import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import '../models/monitored_app.dart';
import '../models/monthly_profile.dart';
import '../models/transaction.dart';

/// Persistência local simples via SharedPreferences (JSON). O app não tem
/// backend: todo o histórico fica só no aparelho do usuário.
class StorageService {
  static const _profileKey = 'profile';
  static const _transactionsKey = 'transactions';
  static const _monitoredAppsKey = 'monitored_apps';

  Future<MonthlyProfile> loadProfile() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_profileKey);
    if (raw == null) return MonthlyProfile.empty;
    return MonthlyProfile.fromJson(jsonDecode(raw) as Map<String, dynamic>);
  }

  Future<void> saveProfile(MonthlyProfile profile) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_profileKey, jsonEncode(profile.toJson()));
  }

  Future<List<BudgetTransaction>> loadTransactions() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_transactionsKey);
    if (raw == null) return [];
    final list = jsonDecode(raw) as List<dynamic>;
    return list
        .map((e) => BudgetTransaction.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<void> saveTransactions(List<BudgetTransaction> transactions) async {
    final prefs = await SharedPreferences.getInstance();
    final raw = jsonEncode(transactions.map((t) => t.toJson()).toList());
    await prefs.setString(_transactionsKey, raw);
  }

  Future<List<MonitoredApp>> loadMonitoredApps() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_monitoredAppsKey);
    if (raw == null) return [];
    final list = jsonDecode(raw) as List<dynamic>;
    return list
        .map((e) => MonitoredApp.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<void> saveMonitoredApps(List<MonitoredApp> apps) async {
    final prefs = await SharedPreferences.getInstance();
    final raw = jsonEncode(apps.map((a) => a.toJson()).toList());
    await prefs.setString(_monitoredAppsKey, raw);
  }
}
