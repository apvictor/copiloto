import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';

import '../models/transaction.dart';
import '../services/budget_engine.dart';
import '../state/app_state.dart';
import '../widgets/currency_text.dart';
import '../widgets/section_card.dart';
import 'add_transaction_screen.dart';
import 'expenses_screen.dart';
import 'monitored_apps_screen.dart';
import 'pending_transactions_screen.dart';
import 'savings_screen.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final summary = appState.todaySummary;
    final pending = appState.pendingTransactions;
    final recent = appState.confirmedTransactions.take(10).toList();

    final double progress = summary.dailyAllowance > 0
        ? (summary.spentToday / summary.dailyAllowance).clamp(0.0, 1.0).toDouble()
        : 0.0;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Orçamento Diário'),
      ),
      drawer: Drawer(
        child: SafeArea(
          child: ListView(
            children: [
              const DrawerHeader(
                child: Align(
                  alignment: Alignment.bottomLeft,
                  child: Text('Menu', style: TextStyle(fontSize: 22)),
                ),
              ),
              ListTile(
                leading: const Icon(Icons.receipt_long),
                title: const Text('Despesas fixas e salário'),
                onTap: () {
                  Navigator.pop(context);
                  Navigator.push(context, MaterialPageRoute(builder: (_) => const ExpensesScreen()));
                },
              ),
              ListTile(
                leading: const Icon(Icons.savings),
                title: const Text('Poupança'),
                onTap: () {
                  Navigator.pop(context);
                  Navigator.push(context, MaterialPageRoute(builder: (_) => const SavingsScreen()));
                },
              ),
              ListTile(
                leading: const Icon(Icons.notifications_active),
                title: const Text('Apps monitorados'),
                onTap: () {
                  Navigator.pop(context);
                  Navigator.push(context, MaterialPageRoute(builder: (_) => const MonitoredAppsScreen()));
                },
              ),
            ],
          ),
        ),
      ),
      body: RefreshIndicator(
        onRefresh: appState.init,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            _DailyBudgetCard(summary: summary, progress: progress),
            if (pending.isNotEmpty) ...[
              const SizedBox(height: 16),
              _PendingBanner(count: pending.length),
            ],
            const SizedBox(height: 16),
            SectionCard(
              title: 'Últimas transações',
              child: recent.isEmpty
                  ? const Padding(
                      padding: EdgeInsets.symmetric(vertical: 8),
                      child: Text('Nenhuma transação ainda. Toque em + para adicionar.'),
                    )
                  : Column(
                      children: [
                        for (final tx in recent) _TransactionTile(transaction: tx),
                      ],
                    ),
            ),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => const AddTransactionScreen()),
        ),
        child: const Icon(Icons.add),
      ),
    );
  }
}

class _DailyBudgetCard extends StatelessWidget {
  final DailySummary summary;
  final double progress;

  const _DailyBudgetCard({required this.summary, required this.progress});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isNegative = summary.remainingToday < 0;

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: isNegative ? theme.colorScheme.errorContainer : theme.colorScheme.primaryContainer,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            isNegative ? 'Hoje você já passou do limite' : 'Você ainda pode gastar hoje',
            style: theme.textTheme.bodyLarge,
          ),
          const SizedBox(height: 4),
          CurrencyText(
            summary.remainingToday,
            style: theme.textTheme.displaySmall?.copyWith(fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 12),
          ClipRRect(
            borderRadius: BorderRadius.circular(8),
            child: LinearProgressIndicator(
              value: progress,
              minHeight: 8,
              backgroundColor: Colors.white.withOpacity(0.4),
            ),
          ),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('Meta diária: ${formatCurrency(summary.dailyAllowance)}'),
              Text('${summary.remainingDays} dias restantes'),
            ],
          ),
        ],
      ),
    );
  }
}

class _PendingBanner extends StatelessWidget {
  final int count;
  const _PendingBanner({required this.count});

  @override
  Widget build(BuildContext context) {
    return Card(
      color: Theme.of(context).colorScheme.tertiaryContainer,
      child: ListTile(
        leading: const Icon(Icons.notifications_paused),
        title: Text('$count transações pendentes de confirmação'),
        subtitle: const Text('Capturadas de notificações. Nada entra no cálculo até você confirmar.'),
        trailing: const Icon(Icons.chevron_right),
        onTap: () => Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => const PendingTransactionsScreen()),
        ),
      ),
    );
  }
}

class _TransactionTile extends StatelessWidget {
  final BudgetTransaction transaction;
  const _TransactionTile({required this.transaction});

  @override
  Widget build(BuildContext context) {
    final isExpense = transaction.type == TransactionType.expense;
    final signedAmount = isExpense ? -transaction.amount : transaction.amount;
    final dateLabel = DateFormat('dd/MM').format(transaction.date);

    return ListTile(
      contentPadding: EdgeInsets.zero,
      leading: CircleAvatar(
        backgroundColor: isExpense
            ? Theme.of(context).colorScheme.errorContainer
            : Theme.of(context).colorScheme.primaryContainer,
        child: Icon(isExpense ? Icons.arrow_upward : Icons.arrow_downward, size: 18),
      ),
      title: Text(transaction.description),
      subtitle: Text('${transaction.category} · $dateLabel'),
      trailing: CurrencyText(signedAmount, colorByValue: true),
      onLongPress: () => context.read<AppState>().deleteTransaction(transaction.id),
    );
  }
}
