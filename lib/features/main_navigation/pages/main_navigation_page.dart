import 'package:flutter/material.dart';

import '../../booking_history/presentation/pages/booking_history_page.dart';
import '../../flight_search/presentation/pages/flight_search_page.dart';

/// Main navigation page with bottom tab bar
///
/// Provides navigation between flight search and booking history
class MainNavigationPage extends StatefulWidget {
  const MainNavigationPage({super.key});

  @override
  State<MainNavigationPage> createState() => _MainNavigationPageState();
}

class _MainNavigationPageState extends State<MainNavigationPage> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(index: _currentIndex, children: const [FlightSearchPage(), BookingHistoryPage()]),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (index) {
          setState(() {
            _currentIndex = index;
          });
        },
        type: BottomNavigationBarType.fixed,
        selectedItemColor: Theme.of(context).colorScheme.primary,
        unselectedItemColor: Colors.grey,
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.flight_takeoff), label: 'Search'),
          BottomNavigationBarItem(icon: Icon(Icons.history), label: 'Bookings'),
        ],
      ),
    );
  }
}
