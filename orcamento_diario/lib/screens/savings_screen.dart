import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../state/app_state.dart';
import '../widgets/currency_text.dart';
import '../widgets/section_card.dart';

class SavingsScreen extends StatefulWidget {
  const SavingsScreen({super.key});

  @override
  State<SavingsScreen> createState() => _SavingsScreenState();
}

class _SavingsScreenState extends State<SavingsScreen> {
  final _amountController = TextEditingController();

  @override
  void dispose() {
    _amountController.dispose();
    super.dispose();
  }

  double? get _amount => double.tryParse(_amountController.text.replaceAll(',', '.'));

  Future<void> _deposit() async {
    final amount = _amount;
    if (amount == null || amount <= 0) return;
    await context.read<AppState>().transferToSavings(amount);
    _amountController.clear();
  }

  Future<void> _withdraw() async {
    final amount = _amount;
    if (amount == null || amount <= 0) return;
    await context.read<AppState>().withdrawFromSavings(amount);
    _amountController.clear();
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();

    return Scaffold(
      appBar: AppBar(title: const Text('Poupança')),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            SectionCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Saldo guardado'),
                  const SizedBox(height: 4),
                  CurrencyText(
                    appState.savingsBalance,
                    style: Theme.of(context).textTheme.headlineMedium,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 8),
            const Text(
              'Dinheiro transferido pra poupança sai do que você tem disponível '
              'pra gastar no dia a dia. Resgatar faz o caminho inverso.',
              style: TextStyle(color: Colors.black54),
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _amountController,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: const InputDecoration(labelText: 'Valor', prefixText: 'R\$ '),
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: _withdraw,
                    icon: const Icon(Icons.arrow_downward),
                    label: const Text('Resgatar'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: FilledButton.icon(
                    onPressed: _deposit,
                    icon: const Icon(Icons.arrow_upward),
                    label: const Text('Guardar'),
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
