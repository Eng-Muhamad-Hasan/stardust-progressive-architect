import 'package:flutter/material.dart';

import 'api.dart';
import 'utils.dart';
import 'widgets.dart';

class SettingsPage extends StatefulWidget {
  const SettingsPage({super.key});

  @override
  State<SettingsPage> createState() => _SettingsPageState();
}

class _SettingsPageState extends State<SettingsPage> {
  bool _notifications = true;
  bool _analytics = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final notifications = await loadFlag('notifications', fallback: true);
    final analytics = await loadFlag('analytics');
    if (!mounted) return;
    setState(() {
      _notifications = notifications;
      _analytics = analytics;
    });
  }

  Future<void> _signOut() async {
    try {
      await Api().signOut();
      if (!mounted) return;
      showSnack(context, 'Signed out');
    } catch (e) {
      if (!mounted) return;
      showSnack(context, 'Could not sign out');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: ListView(
        children: [
          const SectionTitle('Preferences'),
          SwitchListTile(
            title: const Text('Notifications'),
            subtitle: const Text('Mentions and due dates'),
            value: _notifications,
            onChanged: (value) {
              setState(() => _notifications = value);
              saveFlag('notifications', value);
            },
          ),
          SwitchListTile(
            title: const Text('Share analytics'),
            subtitle: const Text('Anonymous usage data'),
            value: _analytics,
            onChanged: (value) {
              setState(() => _analytics = value);
              saveFlag('analytics', value);
            },
          ),
          const SectionTitle('Account'),
          Padding(
            padding: const EdgeInsets.all(kGap),
            child: PrimaryButton(label: 'Sign out', onPressed: _signOut),
          ),
        ],
      ),
    );
  }
}
