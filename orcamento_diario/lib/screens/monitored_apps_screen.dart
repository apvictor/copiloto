import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/monitored_app.dart';
import '../state/app_state.dart';

class MonitoredAppsScreen extends StatefulWidget {
  const MonitoredAppsScreen({super.key});

  @override
  State<MonitoredAppsScreen> createState() => _MonitoredAppsScreenState();
}

class _MonitoredAppsScreenState extends State<MonitoredAppsScreen> {
  bool? _hasAccess;
  final _customPackageController = TextEditingController();
  final _customNameController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _checkAccess();
  }

  @override
  void dispose() {
    _customPackageController.dispose();
    _customNameController.dispose();
    super.dispose();
  }

  Future<void> _checkAccess() async {
    final granted = await context.read<AppState>().hasNotificationAccess();
    if (mounted) setState(() => _hasAccess = granted);
  }

  void _addCustomApp() {
    final package = _customPackageController.text.trim();
    final name = _customNameController.text.trim();
    if (package.isEmpty || name.isEmpty) return;
    context.read<AppState>().addMonitoredApp(
          MonitoredApp(packageName: package, displayName: name),
        );
    _customPackageController.clear();
    _customNameController.clear();
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final activePackages = appState.monitoredApps.map((a) => a.packageName).toSet();

    return Scaffold(
      appBar: AppBar(title: const Text('Apps monitorados')),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            const Text(
              'Escolha quais apps o Orçamento Diário pode ler notificações. '
              'Nada é lançado automaticamente: toda notificação capturada vira '
              'uma transação pendente, que você confirma ou ignora.',
            ),
            const SizedBox(height: 12),
            Card(
              color: _hasAccess == true
                  ? Theme.of(context).colorScheme.primaryContainer
                  : Theme.of(context).colorScheme.errorContainer,
              child: ListTile(
                leading: Icon(_hasAccess == true ? Icons.check_circle : Icons.warning_amber),
                title: Text(_hasAccess == true
                    ? 'Acesso a notificações concedido'
                    : 'Acesso a notificações não concedido'),
                subtitle: const Text('O Android exige que isso seja ativado manualmente.'),
                trailing: TextButton(
                  onPressed: () async {
                    await context.read<AppState>().openNotificationAccessSettings();
                    _checkAccess();
                  },
                  child: const Text('Abrir'),
                ),
              ),
            ),
            const SizedBox(height: 16),
            Text('Apps sugeridos', style: Theme.of(context).textTheme.titleMedium),
            for (final app in suggestedApps)
              CheckboxListTile(
                contentPadding: EdgeInsets.zero,
                value: activePackages.contains(app.packageName),
                title: Text(app.displayName),
                subtitle: Text(app.packageName),
                onChanged: (checked) {
                  if (checked == true) {
                    context.read<AppState>().addMonitoredApp(app);
                  } else {
                    context.read<AppState>().removeMonitoredApp(app.packageName);
                  }
                },
              ),
            const SizedBox(height: 16),
            Text('Adicionar outro app', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 8),
            TextField(
              controller: _customNameController,
              decoration: const InputDecoration(labelText: 'Nome do app'),
            ),
            const SizedBox(height: 8),
            TextField(
              controller: _customPackageController,
              decoration: const InputDecoration(
                labelText: 'Pacote (ex: com.empresa.app)',
                helperText: 'Encontrável nas informações do app, na Play Store.',
              ),
            ),
            const SizedBox(height: 8),
            FilledButton(onPressed: _addCustomApp, child: const Text('Adicionar')),
            const SizedBox(height: 24),
            if (appState.monitoredApps.any((a) => !suggestedApps.any((s) => s.packageName == a.packageName))) ...[
              Text('Apps personalizados', style: Theme.of(context).textTheme.titleMedium),
              for (final app in appState.monitoredApps
                  .where((a) => !suggestedApps.any((s) => s.packageName == a.packageName)))
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  title: Text(app.displayName),
                  subtitle: Text(app.packageName),
                  trailing: IconButton(
                    icon: const Icon(Icons.delete_outline),
                    onPressed: () => context.read<AppState>().removeMonitoredApp(app.packageName),
                  ),
                ),
            ],
          ],
        ),
      ),
    );
  }
}
