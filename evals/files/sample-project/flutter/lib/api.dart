import 'dart:convert';

import 'package:http/http.dart' as http;

const apiBaseUrl = 'https://api.orbit.example';

class Project {
  Project({required this.id, required this.name, required this.openTasks});

  factory Project.fromJson(Map<String, dynamic> json) {
    return Project(
      id: json['id'] as String,
      name: json['name'] as String,
      openTasks: json['openTasks'] as int? ?? 0,
    );
  }

  final String id;
  final String name;
  final int openTasks;
}

class ApiException implements Exception {
  ApiException(this.statusCode);

  final int statusCode;

  @override
  String toString() => 'ApiException($statusCode)';
}

class Api {
  Api({http.Client? client}) : _client = client ?? http.Client();

  final http.Client _client;

  Future<List<Project>> fetchProjects() async {
    final response = await _client.get(Uri.parse('$apiBaseUrl/v1/projects'));
    if (response.statusCode != 200) {
      throw ApiException(response.statusCode);
    }
    final body = jsonDecode(response.body) as Map<String, dynamic>;
    final items = body['data'] as List<dynamic>;
    return items
        .map((item) => Project.fromJson(item as Map<String, dynamic>))
        .toList();
  }

  Future<void> signOut() async {
    final response =
        await _client.post(Uri.parse('$apiBaseUrl/v1/session/sign-out'));
    if (response.statusCode >= 400) {
      throw ApiException(response.statusCode);
    }
  }
}
