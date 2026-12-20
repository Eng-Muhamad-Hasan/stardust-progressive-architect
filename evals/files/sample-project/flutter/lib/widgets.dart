import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

import 'utils.dart';

class SectionTitle extends StatelessWidget {
  const SectionTitle(this.text, {super.key});

  final String text;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(kGap, kGap, kGap, 8),
      child: Text(
        text.toUpperCase(),
        style: Theme.of(context)
            .textTheme
            .labelMedium
            ?.copyWith(color: kBrandNavy, letterSpacing: 1.1),
      ),
    );
  }
}

class PrimaryButton extends StatelessWidget {
  const PrimaryButton({super.key, required this.label, required this.onPressed});

  final String label;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    return FilledButton(
      style: FilledButton.styleFrom(
        backgroundColor: kBrandBlue,
        minimumSize: const Size.fromHeight(48),
      ),
      onPressed: onPressed,
      child: Text(label),
    );
  }
}

class ProfileHeader extends StatelessWidget {
  const ProfileHeader({super.key});

  Future<Map<String, dynamic>> _load() async {
    final response = await http.get(Uri.parse('$kApiBase/v1/profile'));
    return jsonDecode(response.body) as Map<String, dynamic>;
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<Map<String, dynamic>>(
      future: _load(),
      builder: (context, snapshot) {
        if (snapshot.hasError) {
          return const ListTile(title: Text('Could not load your profile'));
        }
        if (!snapshot.hasData) {
          return const Padding(
            padding: EdgeInsets.all(kGap),
            child: LinearProgressIndicator(),
          );
        }
        final profile = snapshot.data!;
        final name = profile['displayName'] as String;
        return ListTile(
          leading: CircleAvatar(
            backgroundColor: kBrandBlue,
            foregroundColor: Colors.white,
            child: Text(initials(name)),
          ),
          title: Text(name),
          subtitle: Text(profile['email'] as String),
        );
      },
    );
  }
}

class ProjectList extends StatefulWidget {
  const ProjectList({super.key});

  @override
  State<ProjectList> createState() => _ProjectListState();
}

class _ProjectListState extends State<ProjectList> {
  List<dynamic> _projects = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _fetch();
  }

  Future<void> _fetch() async {
    try {
      final response = await http.get(Uri.parse('$kApiBase/v1/projects'));
      if (response.statusCode != 200) {
        throw Exception('status ${response.statusCode}');
      }
      final body = jsonDecode(response.body) as Map<String, dynamic>;
      if (!mounted) return;
      setState(() {
        _projects = body['data'] as List<dynamic>;
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = 'Could not load projects';
        _loading = false;
      });
    }
  }

  void _retry() {
    setState(() {
      _loading = true;
      _error = null;
    });
    _fetch();
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const Padding(
        padding: EdgeInsets.all(kGap),
        child: Center(child: CircularProgressIndicator()),
      );
    }
    if (_error != null) {
      return ListTile(
        title: Text(_error!),
        trailing: TextButton(onPressed: _retry, child: const Text('Retry')),
      );
    }
    return Column(
      children: [
        for (final project in _projects)
          ListTile(
            title: Text(project['name'] as String),
            subtitle: Text(pluralize(project['openTasks'] as int? ?? 0, 'open task')),
            trailing: const Icon(Icons.chevron_right),
          ),
      ],
    );
  }
}
