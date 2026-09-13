enum TransactionType { expense, income }

enum TransactionStatus { pending, confirmed }

enum TransactionSource { manual, notification }

/// Categoria especial: mover dinheiro para a poupança conta como despesa
/// (sai do que pode ser gasto no dia a dia) e resgatar conta como receita.
const String savingsCategory = 'Poupança';

const List<String> defaultCategories = [
  'Alimentação',
  'Transporte',
  'Moradia',
  'Lazer',
  'Saúde',
  savingsCategory,
  'Outros',
];

class BudgetTransaction {
  final String id;
  final TransactionType type;
  final TransactionStatus status;
  final TransactionSource source;
  final double amount;
  final String description;
  final String category;
  final DateTime date;
  final DateTime createdAt;

  /// Preenchidos apenas quando [source] é [TransactionSource.notification].
  final String? sourceApp;
  final String? rawNotificationText;

  const BudgetTransaction({
    required this.id,
    required this.type,
    required this.status,
    required this.source,
    required this.amount,
    required this.description,
    required this.category,
    required this.date,
    required this.createdAt,
    this.sourceApp,
    this.rawNotificationText,
  });

  bool get isSavingsMovement => category == savingsCategory;

  BudgetTransaction copyWith({
    TransactionType? type,
    TransactionStatus? status,
    double? amount,
    String? description,
    String? category,
    DateTime? date,
  }) {
    return BudgetTransaction(
      id: id,
      type: type ?? this.type,
      status: status ?? this.status,
      source: source,
      amount: amount ?? this.amount,
      description: description ?? this.description,
      category: category ?? this.category,
      date: date ?? this.date,
      createdAt: createdAt,
      sourceApp: sourceApp,
      rawNotificationText: rawNotificationText,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'type': type.name,
        'status': status.name,
        'source': source.name,
        'amount': amount,
        'description': description,
        'category': category,
        'date': date.toIso8601String(),
        'createdAt': createdAt.toIso8601String(),
        'sourceApp': sourceApp,
        'rawNotificationText': rawNotificationText,
      };

  factory BudgetTransaction.fromJson(Map<String, dynamic> json) {
    return BudgetTransaction(
      id: json['id'] as String,
      type: TransactionType.values.byName(json['type'] as String),
      status: TransactionStatus.values.byName(json['status'] as String),
      source: TransactionSource.values.byName(json['source'] as String),
      amount: (json['amount'] as num).toDouble(),
      description: json['description'] as String,
      category: json['category'] as String,
      date: DateTime.parse(json['date'] as String),
      createdAt: DateTime.parse(json['createdAt'] as String),
      sourceApp: json['sourceApp'] as String?,
      rawNotificationText: json['rawNotificationText'] as String?,
    );
  }
}
