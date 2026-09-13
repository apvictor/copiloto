import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';

import '../models/transaction.dart';
import '../state/app_state.dart';

class PendingTransactionsScreen extends StatelessWidget {
  const PendingTransactionsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final pending = context.watch<AppState>().pendingTransactions;

    return Scaffold(
      appBar: AppBar(title: const Text('Transações pendentes')),
      body: pending.isEmpty
          ? const Center(child: Text('Nada pendente por aqui.'))
          : ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: pending.length,
              itemBuilder: (context, index) => Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: _PendingCard(transaction: pending[index]),
              ),
            ),
    );
  }
}

class _PendingCard extends StatefulWidget {
  final BudgetTransaction transaction;
  const _PendingCard({required this.transaction});

  @override
  State<_PendingCard> createState() => _PendingCardState();
}

class _PendingCardState extends State<_PendingCard> {
  late TransactionType _type;
  late TextEditingController _amountController;
  late TextEditingController _descriptionController;
  late String _category;

  @override
  void initState() {
    super.initState();
    _type = widget.transaction.type;
    _amountController = TextEditingController(
      text: widget.transaction.amount > 0 ? widget.transaction.amount.toStringAsFixed(2) : '',
    );
    _descriptionController = TextEditingController(text: widget.transaction.description);
    _category = defaultCategories.contains(widget.transaction.category)
        ? widget.transaction.category
        : defaultCategories.last;
  }

  @override
  void dispose() {
    _amountController.dispose();
    _descriptionController.dispose();
    super.dispose();
  }

  Future<void> _confirm() async {
    final amount = double.tryParse(_amountController.text.replaceAll(',', '.'));
    if (amount == null || amount <= 0) return;
    await context.read<AppState>().confirmPendingTransaction(
          widget.transaction.id,
          type: _type,
          amount: amount,
          description: _descriptionController.text.trim(),
          category: _category,
        );
  }

  @override
  Widget build(BuildContext context) {
    final t = widget.transaction;
    final dateLabel = DateFormat('dd/MM HH:mm').format(t.date);

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(Icons.notifications, size: 18),
                const SizedBox(width: 8),
                Expanded(child: Text(t.sourceApp ?? 'App desconhecido', style: const TextStyle(fontWeight: FontWeight.bold))),
                Text(dateLabel, style: Theme.of(context).textTheme.bodySmall),
              ],
            ),
            if (t.rawNotificationText != null && t.rawNotificationText!.isNotEmpty) ...[
              const SizedBox(height: 4),
              Text(t.rawNotificationText!, style: Theme.of(context).textTheme.bodySmall),
            ],
            const SizedBox(height: 12),
            SegmentedButton<TransactionType>(
              segments: const [
                ButtonSegment(value: TransactionType.expense, label: Text('Gasto')),
                ButtonSegment(value: TransactionType.income, label: Text('Receita')),
              ],
              selected: {_type},
              onSelectionChanged: (s) => setState(() => _type = s.first),
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _amountController,
                    keyboardType: const TextInputType.numberWithOptions(decimal: true),
                    decoration: const InputDecoration(labelText: 'Valor', prefixText: 'R\$ '),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: DropdownButtonFormField<String>(
                    value: _category,
                    decoration: const InputDecoration(labelText: 'Categoria'),
                    items: [
                      for (final c in defaultCategories) DropdownMenuItem(value: c, child: Text(c)),
                    ],
                    onChanged: (value) => setState(() => _category = value ?? _category),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _descriptionController,
              decoration: const InputDecoration(labelText: 'Descrição'),
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () => context.read<AppState>().deleteTransaction(t.id),
                    child: const Text('Ignorar'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: FilledButton(
                    onPressed: _confirm,
                    child: const Text('Confirmar'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
