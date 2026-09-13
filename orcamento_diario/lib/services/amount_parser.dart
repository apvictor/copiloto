/// Tenta extrair um valor monetário em reais de um texto livre, como o
/// corpo de uma notificação de banco ("Você recebeu um Pix de R$ 45,90 de
/// João"). Retorna null quando não encontra nada reconhecível — nesse
/// caso a transação pendente fica com valor 0 e o usuário completa na mão.
class AmountParser {
  const AmountParser._();

  static final RegExp _pattern = RegExp(
    r'R\$\s*([0-9]{1,3}(?:\.[0-9]{3})*,[0-9]{2}|[0-9]+,[0-9]{2}|[0-9]+)',
  );

  static double? tryParse(String text) {
    final match = _pattern.firstMatch(text);
    if (match == null) return null;

    final raw = match.group(1)!;
    final normalized = raw.contains(',')
        ? raw.replaceAll('.', '').replaceAll(',', '.')
        : raw;

    return double.tryParse(normalized);
  }
}
