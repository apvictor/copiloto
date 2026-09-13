import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../state/app_state.dart';
import '../widgets/currency_text.dart';
import '../widgets/section_card.dart';

class ExpensesScreen extends StatefulWidget {
  const ExpensesScreen({super.key});

  @override
  State<ExpensesScreen> createState() => _ExpensesScreenState();
}

class _ExpensesScreenState extends State<ExpensesScreen> {
  final _salaryController = TextEditingController();
  final _nameController = TextEditingController();
  final _amountController = TextEditingController();
  bool _salaryInitialized = false;

  @override
  void dispose() {
    _salaryController.dispose();
    _nameController.dispose();
    _amountController.dispose();
    super.dispose();
  }

  Future<void> _addExpense() async {
    final name = _nameController.text.trim();
    final amount = double.tryParse(_amountController.text.replaceAll(',', '.'));
    if (name.isEmpty || amount == null || amount <= 0) return;
    await context.read<AppState>().addFixedExpense(name, amount);
    _nameController.clear();
    _amountController.clear();
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final profile = appState.profile;

    if (!_salaryInitialized) {
      _salaryController.text = profile.salary > 0 ? profile.salary.toStringAsFixed(2) : '';
      _salaryInitialized = true;
    }

    return Scaffold(
      appBar: AppBar(title: const Text('Salário e despesas fixas')),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            TextField(
              controller: _salaryController,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: const InputDecoration(labelText: 'Salário mensal', prefixText: 'R\$ '),
              onSubmitted: (value) {
                final amount = double.tryParse(value.replaceAll(',', '.'));
                if (amount != null && amount >= 0) {
                  context.read<AppState>().setSalary(amount);
                }
              },
              onEditingComplete: () {
                final amount = double.tryParse(_salaryController.text.replaceAll(',', '.'));
                if (amount != null && amount >= 0) {
                  context.read<AppState>().setSalary(amount);
                }
              },
            ),
            const SizedBox(height: 24),
            SectionCard(
              title: 'Despesas fixas',
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  for (final e in profile.fixedExpenses)
                    ListTile(
                      contentPadding: EdgeInsets.zero,
                      title: Text(e.name),
                      trailing: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          CurrencyText(e.amount),
                          IconButton(
                            icon: const Icon(Icons.delete_outline),
                            onPressed: () => context.read<AppState>().removeFixedExpense(e.id),
                          ),
                        ],
                      ),
                    ),
                  Row(
                    children: [
                      Expanded(
                        flex: 3,
                        child: TextField(
                          controller: _nameController,
                          decoration: const InputDecoration(labelText: 'Nome'),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        flex: 2,
                        child: TextField(
                          controller: _amountController,
                          keyboardType: const TextInputType.numberWithOptions(decimal: true),
                          decoration: const InputDecoration(labelText: 'Valor'),
                        ),
                      ),
                      IconButton(icon: const Icon(Icons.add_circle), onPressed: _addExpense),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            SectionCard(
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Disponível por mês'),
                  CurrencyText(profile.monthlyAvailable, colorByValue: true),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
