import '../models/monthly_profile.dart';
import '../models/transaction.dart';

/// Resultado do cálculo do orçamento diário para uma data de referência.
class DailySummary {
  /// Quanto dá pra gastar por dia, considerando o saldo já recalculado
  /// (inclui sobras ou déficits dos dias anteriores redistribuídos).
  final double dailyAllowance;

  /// Quanto ainda pode ser gasto hoje (allowance de hoje - já gasto hoje).
  final double remainingToday;

  final double spentToday;
  final double incomeToday;

  /// Saldo total disponível para o restante do mês (hoje + dias futuros).
  final double poolForRemainingDays;

  final int remainingDays;
  final int totalDaysInMonth;
  final double totalAvailableForMonth;

  const DailySummary({
    required this.dailyAllowance,
    required this.remainingToday,
    required this.spentToday,
    required this.incomeToday,
    required this.poolForRemainingDays,
    required this.remainingDays,
    required this.totalDaysInMonth,
    required this.totalAvailableForMonth,
  });

  static const zero = DailySummary(
    dailyAllowance: 0,
    remainingToday: 0,
    spentToday: 0,
    incomeToday: 0,
    poolForRemainingDays: 0,
    remainingDays: 0,
    totalDaysInMonth: 0,
    totalAvailableForMonth: 0,
  );
}

class BudgetEngine {
  const BudgetEngine._();

  static bool _isSameDay(DateTime a, DateTime b) =>
      a.year == b.year && a.month == b.month && a.day == b.day;

  static int daysInMonth(DateTime date) {
    final firstOfNextMonth = date.month == 12
        ? DateTime(date.year + 1, 1, 1)
        : DateTime(date.year, date.month + 1, 1);
    return firstOfNextMonth.subtract(const Duration(days: 1)).day;
  }

  /// Soma líquida das transações: receitas somam, despesas (incluindo
  /// aportes de poupança) subtraem.
  static double _net(Iterable<BudgetTransaction> transactions) {
    return transactions.fold(0.0, (sum, t) {
      return sum + (t.type == TransactionType.expense ? -t.amount : t.amount);
    });
  }

  /// Calcula o resumo do dia [referenceDate] com base no perfil mensal e
  /// nas transações já confirmadas (transações pendentes nunca entram
  /// nesse cálculo).
  ///
  /// A ideia central: o que sobra (ou falta) nos dias já passados do mês
  /// é somado de volta ao saldo disponível e redividido igualmente entre
  /// os dias que restam, incluindo hoje. Isso faz o valor diário subir
  /// quando o usuário gasta menos que o previsto, e cair quando gasta mais.
  static DailySummary computeDailySummary({
    required MonthlyProfile profile,
    required List<BudgetTransaction> confirmedTransactions,
    required DateTime referenceDate,
  }) {
    if (!profile.isConfigured) return DailySummary.zero;

    final today = DateTime(
      referenceDate.year,
      referenceDate.month,
      referenceDate.day,
    );

    final monthTransactions = confirmedTransactions.where(
      (t) => t.date.year == today.year && t.date.month == today.month,
    );

    final beforeToday =
        monthTransactions.where((t) => !_isSameDay(t.date, today) && t.date.isBefore(today));
    final onToday = monthTransactions.where((t) => _isSameDay(t.date, today));

    final totalAvailable = profile.monthlyAvailable;
    final totalDays = daysInMonth(today);
    final remainingDays = totalDays - today.day + 1;

    final netBeforeToday = _net(beforeToday);
    final poolForRemainingDays = totalAvailable + netBeforeToday;
    final dailyAllowance =
        remainingDays > 0 ? poolForRemainingDays / remainingDays : 0.0;

    final spentToday = onToday
        .where((t) => t.type == TransactionType.expense)
        .fold(0.0, (sum, t) => sum + t.amount);
    final incomeToday = onToday
        .where((t) => t.type == TransactionType.income)
        .fold(0.0, (sum, t) => sum + t.amount);

    final remainingToday = dailyAllowance + incomeToday - spentToday;

    return DailySummary(
      dailyAllowance: dailyAllowance,
      remainingToday: remainingToday,
      spentToday: spentToday,
      incomeToday: incomeToday,
      poolForRemainingDays: poolForRemainingDays,
      remainingDays: remainingDays,
      totalDaysInMonth: totalDays,
      totalAvailableForMonth: totalAvailable,
    );
  }

  /// Saldo acumulado na poupança: aportes (despesas na categoria
  /// [savingsCategory]) menos resgates (receitas na mesma categoria).
  static double savingsBalance(List<BudgetTransaction> confirmedTransactions) {
    final savingsTx =
        confirmedTransactions.where((t) => t.isSavingsMovement);
    return savingsTx.fold(0.0, (sum, t) {
      return sum + (t.type == TransactionType.expense ? t.amount : -t.amount);
    });
  }
}
