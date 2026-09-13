import 'package:flutter_test/flutter_test.dart';
import 'package:orcamento_diario/models/fixed_expense.dart';
import 'package:orcamento_diario/models/monthly_profile.dart';
import 'package:orcamento_diario/models/transaction.dart';
import 'package:orcamento_diario/services/budget_engine.dart';

void main() {
  final profile = MonthlyProfile(
    salary: 3000,
    fixedExpenses: const [
      FixedExpense(id: '1', name: 'Aluguel', amount: 1000),
    ],
  );
  // Disponível no mês: 2000. Janeiro/2026 tem 31 dias.

  BudgetTransaction expense({
    required double amount,
    required DateTime date,
    String category = 'Outros',
    TransactionStatus status = TransactionStatus.confirmed,
  }) {
    return BudgetTransaction(
      id: 'e-${date.day}-$amount',
      type: TransactionType.expense,
      status: status,
      source: TransactionSource.manual,
      amount: amount,
      description: 'teste',
      category: category,
      date: date,
      createdAt: date,
    );
  }

  BudgetTransaction income({required double amount, required DateTime date}) {
    return BudgetTransaction(
      id: 'i-${date.day}-$amount',
      type: TransactionType.income,
      status: TransactionStatus.confirmed,
      source: TransactionSource.manual,
      amount: amount,
      description: 'extra',
      category: 'Outros',
      date: date,
      createdAt: date,
    );
  }

  test('sem transações, allowance diário é o disponível dividido pelos dias do mês', () {
    final summary = BudgetEngine.computeDailySummary(
      profile: profile,
      confirmedTransactions: [],
      referenceDate: DateTime(2026, 1, 1),
    );

    expect(summary.totalAvailableForMonth, 2000);
    expect(summary.remainingDays, 31);
    expect(summary.dailyAllowance, closeTo(2000 / 31, 0.001));
    expect(summary.remainingToday, closeTo(2000 / 31, 0.001));
  });

  test('gastar menos que o previsto ontem aumenta o valor de hoje', () {
    final baseline = 2000 / 31;
    final spentYesterday = 40.0; // menor que o baseline (~64,52)

    final summary = BudgetEngine.computeDailySummary(
      profile: profile,
      confirmedTransactions: [
        expense(amount: spentYesterday, date: DateTime(2026, 1, 1)),
      ],
      referenceDate: DateTime(2026, 1, 2),
    );

    final expectedPool = 2000 - spentYesterday;
    final expectedAllowance = expectedPool / 30;

    expect(summary.remainingDays, 30);
    expect(summary.dailyAllowance, closeTo(expectedAllowance, 0.001));
    expect(summary.dailyAllowance, greaterThan(baseline));
  });

  test('gastar mais que o previsto reduz o valor dos próximos dias', () {
    final summary = BudgetEngine.computeDailySummary(
      profile: profile,
      confirmedTransactions: [
        expense(amount: 200, date: DateTime(2026, 1, 1)),
      ],
      referenceDate: DateTime(2026, 1, 2),
    );

    final baseline = 2000 / 31;
    expect(summary.dailyAllowance, lessThan(baseline));
  });

  test('transações pendentes não afetam o cálculo', () {
    final withPending = BudgetEngine.computeDailySummary(
      profile: profile,
      confirmedTransactions: [
        expense(
          amount: 500,
          date: DateTime(2026, 1, 1),
          status: TransactionStatus.pending,
        ),
      ],
      referenceDate: DateTime(2026, 1, 2),
    );

    final withoutAny = BudgetEngine.computeDailySummary(
      profile: profile,
      confirmedTransactions: [],
      referenceDate: DateTime(2026, 1, 2),
    );

    expect(withPending.dailyAllowance, closeTo(withoutAny.dailyAllowance, 0.001));
  });

  test('receita extra confirmada aumenta o saldo disponível', () {
    final summary = BudgetEngine.computeDailySummary(
      profile: profile,
      confirmedTransactions: [
        income(amount: 100, date: DateTime(2026, 1, 1)),
      ],
      referenceDate: DateTime(2026, 1, 2),
    );

    final expectedAllowance = (2000 + 100) / 30;
    expect(summary.dailyAllowance, closeTo(expectedAllowance, 0.001));
  });

  test('gasto de hoje reduz o quanto ainda pode ser gasto hoje', () {
    final summary = BudgetEngine.computeDailySummary(
      profile: profile,
      confirmedTransactions: [
        expense(amount: 30, date: DateTime(2026, 1, 5)),
      ],
      referenceDate: DateTime(2026, 1, 5),
    );

    expect(summary.spentToday, 30);
    expect(summary.remainingToday, closeTo(summary.dailyAllowance - 30, 0.001));
  });

  test('aporte para poupança conta como despesa no cálculo diário', () {
    final summary = BudgetEngine.computeDailySummary(
      profile: profile,
      confirmedTransactions: [
        expense(amount: 100, date: DateTime(2026, 1, 1), category: savingsCategory),
      ],
      referenceDate: DateTime(2026, 1, 2),
    );

    final expectedAllowance = (2000 - 100) / 30;
    expect(summary.dailyAllowance, closeTo(expectedAllowance, 0.001));
  });

  test('saldo da poupança soma aportes e subtrai resgates', () {
    final balance = BudgetEngine.savingsBalance([
      expense(amount: 100, date: DateTime(2026, 1, 1), category: savingsCategory),
      expense(amount: 50, date: DateTime(2026, 1, 5), category: savingsCategory),
      income(amount: 30, date: DateTime(2026, 1, 10)).copyWith(category: savingsCategory),
    ]);

    expect(balance, closeTo(120, 0.001));
  });
}
