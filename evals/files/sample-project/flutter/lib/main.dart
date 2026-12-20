import 'package:flutter/material.dart';

import 'home_page.dart';
import 'utils.dart';

void main() {
  runApp(const OrbitApp());
}

class OrbitApp extends StatelessWidget {
  const OrbitApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Orbit',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: kBrandBlue),
        useMaterial3: true,
      ),
      home: const HomePage(),
    );
  }
}
