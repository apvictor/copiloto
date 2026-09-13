import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/fixed_expense.dart';
import '../state/app_state.dart';
import '../widgets/currency_text.dart';
import '../widgets/section_card.dart';

class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key});

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  final _salaryController = TextEditingController();
  final _expenseNameController = TextEditingController();
  final _expenseAmountController = TextEditingController();
  final List<FixedExpense> _draftExpenses = [];
  bool _saving = false;

  @override
  void dispose() {
    _salaryController.dispose();
    _expenseNameController.dispose();
    _expenseAmountController.dispose();
    super.dispose();
  }

  double get _salary => double.tryParse(_salaryController.text.replaceAll(',', '.')) ?? 0;

  double get _totalExpenses =>
      _draftExpenses.fold(0.0, (sum, e) => sum + e.amount);

  void _addDraftExpense() {
    final name = _expenseNameController.text.trim();
    final amount = double.tryParse(_expenseAmountController.text.replaceAll(',', '.'));
    if (name.isEmpty || amount == null || amount <= 0) return;
    setState(() {
      _draftExpenses.add(FixedExpense(id: name + DateTime.now().toIso8601String(), name: name, amount: amount));
      _expenseNameController.clear();
      _expenseAmountController.clear();
    });
  }

  Future<void> _submit() async {
    if (_salary <= 0) return;
    setState(() => _saving = true);
    final appState = context.read<AppState>();
    await appState.setSalary(_salary);
    for (final expense in _draftExpenses) {
      await appState.addFixedExpense(expense.name, expense.amount);
    }
    if (mounted) setState(() => _saving = false);
  }

  @override
  Widget build(BuildContext context) {
    final available = _salary - _totalExpenses;

    return Scaffold(
      appBar: AppBar(title: const Text('Vamos começar')),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Text(
              'Quanto você recebe por mês?',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 8),
            const Text(
              'Isso serve de base para calcular quanto dá pra gastar por dia.',
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _salaryController,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: const InputDecoration(
                labelText: 'Salário mensal',
                prefixText: 'R\$ ',
              ),
              onChanged: (_) => setState(() {}),
            ),
            const SizedBox(height: 24),
            SectionCard(
              title: 'Despesas fixas mensais',
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Aluguel, contas, assinaturas... o que sai todo mês.'),
                  const SizedBox(height: 12),
                  for (final expense in _draftExpenses)
                    ListTile(
                      contentPadding: EdgeInsets.zero,
                      title: Text(expense.name),
                      trailing: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          CurrencyText(expense.amount),
                          IconButton(
                            icon: const Icon(Icons.close, size: 18),
                            onPressed: () => setState(() => _draftExpenses.remove(expense)),
                          ),
                        ],
                      ),
                    ),
                  Row(
                    children: [
                      Expanded(
                        flex: 3,
                        child: TextField(
                          controller: _expenseNameController,
                          decoration: const InputDecoration(labelText: 'Nome'),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        flex: 2,
                        child: TextField(
                          controller: _expenseAmountController,
                          keyboardType: const TextInputType.numberWithOptions(decimal: true),
                          decoration: const InputDecoration(labelText: 'Valor'),
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.add_circle),
                        onPressed: _addDraftExpense,
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),
            SectionCard(
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Disponível por mês'),
                  CurrencyText(
                    available,
                    style: Theme.of(context).textTheme.titleLarge,
                    colorByValue: true,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),
            FilledButton(
              onPressed: _salary > 0 && !_saving ? _submit : null,
              child: _saving
                  ? const SizedBox(
                      height: 16,
                      width: 16,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    )
                  : const Text('Começar'),
            ),
          ],
        ),
      ),
    );
  }
}
