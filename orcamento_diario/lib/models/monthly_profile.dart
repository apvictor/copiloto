import 'fixed_expense.dart';

/// Perfil financeiro do usuário: salário e despesas fixas mensais.
class MonthlyProfile {
  final double salary;
  final List<FixedExpense> fixedExpenses;

  const MonthlyProfile({
    required this.salary,
    this.fixedExpenses = const [],
  });

  bool get isConfigured => salary > 0;

  double get totalFixedExpenses =>
      fixedExpenses.fold(0.0, (sum, e) => sum + e.amount);

  /// Quanto sobra no mês depois das despesas fixas, antes de qualquer
  /// gasto do dia a dia ou aporte de poupança.
  double get monthlyAvailable => salary - totalFixedExpenses;

  MonthlyProfile copyWith({
    double? salary,
    List<FixedExpense>? fixedExpenses,
  }) {
    return MonthlyProfile(
      salary: salary ?? this.salary,
      fixedExpenses: fixedExpenses ?? this.fixedExpenses,
    );
  }

  Map<String, dynamic> toJson() => {
        'salary': salary,
        'fixedExpenses': fixedExpenses.map((e) => e.toJson()).toList(),
      };

  factory MonthlyProfile.fromJson(Map<String, dynamic> json) {
    return MonthlyProfile(
      salary: (json['salary'] as num).toDouble(),
      fixedExpenses: (json['fixedExpenses'] as List<dynamic>? ?? [])
          .map((e) => FixedExpense.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }

  static const empty = MonthlyProfile(salary: 0, fixedExpenses: []);
}
