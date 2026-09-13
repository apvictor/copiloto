import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:uuid/uuid.dart';

import '../models/fixed_expense.dart';
import '../models/monitored_app.dart';
import '../models/monthly_profile.dart';
import '../models/transaction.dart';
import '../services/amount_parser.dart';
import '../services/budget_engine.dart';
import '../services/notification_bridge.dart';
import '../services/storage_service.dart';
import '../services/widget_service.dart';

/// Estado central do app: perfil financeiro, transações e apps
/// monitorados. Tudo passa por aqui antes de ser persistido e refletido
/// no widget da tela inicial.
class AppState extends ChangeNotifier {
  AppState({
    StorageService? storage,
    NotificationBridge? notificationBridge,
  })  : _storage = storage ?? StorageService(),
        _notifications = notificationBridge ?? NotificationBridge();

  final StorageService _storage;
  final NotificationBridge _notifications;
  final _uuid = const Uuid();
  StreamSubscription<CapturedNotification>? _liveSub;

  MonthlyProfile _profile = MonthlyProfile.empty;
  List<BudgetTransaction> _transactions = [];
  List<MonitoredApp> _monitoredApps = [];
  bool _loading = true;

  MonthlyProfile get profile => _profile;
  List<MonitoredApp> get monitoredApps => List.unmodifiable(_monitoredApps);
  bool get loading => _loading;

  List<BudgetTransaction> get pendingTransactions => _transactions
      .where((t) => t.status == TransactionStatus.pending)
      .toList()
    ..sort((a, b) => b.date.compareTo(a.date));

  List<BudgetTransaction> get confirmedTransactions => _transactions
      .where((t) => t.status == TransactionStatus.confirmed)
      .toList()
    ..sort((a, b) => b.date.compareTo(a.date));

  DailySummary get todaySummary => BudgetEngine.computeDailySummary(
        profile: _profile,
        confirmedTransactions: confirmedTransactions,
        referenceDate: DateTime.now(),
      );

  double get savingsBalance => BudgetEngine.savingsBalance(confirmedTransactions);

  Future<void> init() async {
    _profile = await _storage.loadProfile();
    _transactions = await _storage.loadTransactions();
    _monitoredApps = await _storage.loadMonitoredApps();
    _loading = false;
    notifyListeners();

    unawaited(_notifications.setMonitoredPackages(_monitoredPackageNames));

    await _drainQueuedNotifications();
    _liveSub = _notifications.liveEvents.listen(_onCapturedNotification);
    unawaited(_updateWidget());
  }

  @override
  void dispose() {
    _liveSub?.cancel();
    super.dispose();
  }

  // ----- Perfil -----------------------------------------------------

  Future<void> setSalary(double salary) async {
    _profile = _profile.copyWith(salary: salary);
    await _persistProfile();
  }

  Future<void> addFixedExpense(String name, double amount) async {
    final expense = FixedExpense(id: _uuid.v4(), name: name, amount: amount);
    _profile = _profile.copyWith(
      fixedExpenses: [..._profile.fixedExpenses, expense],
    );
    await _persistProfile();
  }

  Future<void> removeFixedExpense(String id) async {
    _profile = _profile.copyWith(
      fixedExpenses:
          _profile.fixedExpenses.where((e) => e.id != id).toList(),
    );
    await _persistProfile();
  }

  Future<void> _persistProfile() async {
    await _storage.saveProfile(_profile);
    notifyListeners();
    await _updateWidget();
  }

  // ----- Transações ---------------------------------------------------

  Future<void> addManualTransaction({
    required TransactionType type,
    required double amount,
    required String description,
    required String category,
    DateTime? date,
  }) async {
    final tx = BudgetTransaction(
      id: _uuid.v4(),
      type: type,
      status: TransactionStatus.confirmed,
      source: TransactionSource.manual,
      amount: amount,
      description: description,
      category: category,
      date: date ?? DateTime.now(),
      createdAt: DateTime.now(),
    );
    _transactions = [..._transactions, tx];
    await _persistTransactions();
  }

  Future<void> confirmPendingTransaction(
    String id, {
    required TransactionType type,
    required double amount,
    required String description,
    required String category,
  }) async {
    _transactions = _transactions.map((t) {
      if (t.id != id) return t;
      return t.copyWith(
        status: TransactionStatus.confirmed,
        type: type,
        amount: amount,
        description: description,
        category: category,
      );
    }).toList();
    await _persistTransactions();
  }

  Future<void> deleteTransaction(String id) async {
    _transactions = _transactions.where((t) => t.id != id).toList();
    await _persistTransactions();
  }

  Future<void> transferToSavings(double amount, {String description = 'Transferência para poupança'}) {
    return addManualTransaction(
      type: TransactionType.expense,
      amount: amount,
      description: description,
      category: savingsCategory,
    );
  }

  Future<void> withdrawFromSavings(double amount, {String description = 'Resgate da poupança'}) {
    return addManualTransaction(
      type: TransactionType.income,
      amount: amount,
      description: description,
      category: savingsCategory,
    );
  }

  Future<void> _persistTransactions() async {
    await _storage.saveTransactions(_transactions);
    notifyListeners();
    await _updateWidget();
  }

  // ----- Apps monitorados / notificações ------------------------------

  List<String> get _monitoredPackageNames =>
      _monitoredApps.map((a) => a.packageName).toList();

  Future<void> addMonitoredApp(MonitoredApp app) async {
    if (_monitoredApps.any((a) => a.packageName == app.packageName)) return;
    _monitoredApps = [..._monitoredApps, app];
    await _persistMonitoredApps();
  }

  Future<void> removeMonitoredApp(String packageName) async {
    _monitoredApps =
        _monitoredApps.where((a) => a.packageName != packageName).toList();
    await _persistMonitoredApps();
  }

  Future<void> _persistMonitoredApps() async {
    await _storage.saveMonitoredApps(_monitoredApps);
    await _notifications.setMonitoredPackages(_monitoredPackageNames);
    notifyListeners();
  }

  Future<bool> hasNotificationAccess() => _notifications.hasNotificationAccess();

  Future<void> openNotificationAccessSettings() =>
      _notifications.openNotificationAccessSettings();

  Future<void> _drainQueuedNotifications() async {
    final queued = await _notifications.drainQueuedNotifications();
    for (final n in queued) {
      _addPendingFromNotification(n);
    }
    if (queued.isNotEmpty) await _persistTransactions();
  }

  void _onCapturedNotification(CapturedNotification n) {
    _addPendingFromNotification(n);
    unawaited(_persistTransactions());
  }

  void _addPendingFromNotification(CapturedNotification n) {
    final monitored = _monitoredApps.where((a) => a.packageName == n.packageName);
    final defaultType =
        monitored.isNotEmpty ? monitored.first.defaultType : TransactionType.expense;

    final tx = BudgetTransaction(
      id: _uuid.v4(),
      type: defaultType,
      status: TransactionStatus.pending,
      source: TransactionSource.notification,
      amount: AmountParser.tryParse(n.text) ?? 0,
      description: n.title.isNotEmpty ? n.title : n.text,
      category: 'Outros',
      date: n.postTime,
      createdAt: DateTime.now(),
      sourceApp: n.packageName,
      rawNotificationText: n.text,
    );
    _transactions = [..._transactions, tx];
    notifyListeners();
  }

  Future<void> _updateWidget() async {
    try {
      await WidgetService.update(todaySummary);
    } catch (_) {
      // Sem widget nativo configurado ainda, ou plataforma sem suporte
      // (ex: rodando testes/desktop). Não deve derrubar o app.
    }
  }
}
