class FixedExpense {
  final String id;
  final String name;
  final double amount;

  const FixedExpense({
    required this.id,
    required this.name,
    required this.amount,
  });

  FixedExpense copyWith({String? name, double? amount}) {
    return FixedExpense(
      id: id,
      name: name ?? this.name,
      amount: amount ?? this.amount,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'amount': amount,
      };

  factory FixedExpense.fromJson(Map<String, dynamic> json) {
    return FixedExpense(
      id: json['id'] as String,
      name: json['name'] as String,
      amount: (json['amount'] as num).toDouble(),
    );
  }
}
