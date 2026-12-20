import 'package:flutter/material.dart';

import 'settings_page.dart';
import 'utils.dart';
import 'widgets.dart';

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Orbit'),
        actions: [
          IconButton(
            icon: const Icon(Icons.settings_outlined),
            tooltip: 'Settings',
            onPressed: () {
              Navigator.of(context).push(
                MaterialPageRoute<void>(builder: (_) => const SettingsPage()),
              );
            },
          ),
        ],
      ),
      body: ListView(
        children: [
          const ProfileHeader(),
          const SectionTitle('Projects'),
          const ProjectList(),
          Padding(
            padding: const EdgeInsets.all(kGap),
            child: Text(
              'Updated ${formatDate(DateTime.now())}',
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ),
        ],
      ),
    );
  }
}
