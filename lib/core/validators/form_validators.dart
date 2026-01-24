import 'package:intl/intl.dart';

/// Form validation utility class
///
/// Provides static methods for validating various form inputs
class FormValidators {
  /// Validates that a field is not empty
  ///
  /// [value] - The value to validate
  /// [fieldName] - The name of the field for error messages
  /// Returns error message if invalid, null otherwise
  static String? validateRequired(String? value, String fieldName) {
    if (value == null || value.trim().isEmpty) {
      return '$fieldName is required';
    }
    return null;
  }

  /// Validates minimum length of a string
  ///
  /// [value] - The value to validate
  /// [minLength] - Minimum required length
  /// [fieldName] - The name of the field for error messages
  /// Returns error message if invalid, null otherwise
  static String? validateMinLength(String? value, int minLength, String fieldName) {
    if (value != null && value.length < minLength) {
      return '$fieldName must be at least $minLength characters';
    }
    return null;
  }

  /// Validates that a date is in the future
  ///
  /// [date] - The date to validate
  /// Returns error message if invalid, null otherwise
  static String? validateFutureDate(DateTime? date) {
    if (date == null) {
      return 'Date is required';
    }
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final selectedDate = DateTime(date.year, date.month, date.day);

    if (selectedDate.isBefore(today)) {
      return 'Date must be in the future';
    }
    return null;
  }

  /// Validates email format
  ///
  /// [value] - The email to validate
  /// Returns error message if invalid, null otherwise
  static String? validateEmail(String? value) {
    if (value == null || value.trim().isEmpty) {
      return 'Email is required';
    }
    final emailRegex = RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$');
    if (!emailRegex.hasMatch(value.trim())) {
      return 'Please enter a valid email';
    }
    return null;
  }

  /// Validates phone number format
  ///
  /// [value] - The phone number to validate
  /// Returns error message if invalid, null otherwise
  static String? validatePhone(String? value) {
    if (value == null || value.trim().isEmpty) {
      return 'Phone is required';
    }
    final phoneRegex = RegExp(r'^\+?[0-9]{10,15}$');
    if (!phoneRegex.hasMatch(value.replaceAll(RegExp(r'[\s-]'), ''))) {
      return 'Please enter a valid phone number';
    }
    return null;
  }

  /// Validates that value is either a valid email or phone number
  ///
  /// [value] - The value to validate
  /// Returns error message if invalid, null otherwise
  static String? validateEmailOrPhone(String? value) {
    if (value == null || value.trim().isEmpty) {
      return 'Email or phone is required';
    }
    final emailError = validateEmail(value);
    final phoneError = validatePhone(value);
    if (emailError != null && phoneError != null) {
      return 'Please enter a valid email or phone number';
    }
    return null;
  }

  /// Validates booking reference format (alphanumeric, 6-10 characters)
  ///
  /// [value] - The booking reference to validate
  /// Returns error message if invalid, null otherwise
  static String? validateBookingReference(String? value) {
    if (value == null || value.trim().isEmpty) {
      return 'Booking reference is required';
    }
    final refRegex = RegExp(r'^[A-Z0-9]{6,10}$');
    if (!refRegex.hasMatch(value.trim().toUpperCase())) {
      return 'Booking reference must be 6-10 alphanumeric characters';
    }
    return null;
  }

  /// Validates passenger count (1-10)
  ///
  /// [count] - The passenger count to validate
  /// Returns error message if invalid, null otherwise
  static String? validatePassengerCount(int? count) {
    if (count == null) {
      return 'Passenger count is required';
    }
    if (count < 1) {
      return 'At least 1 passenger is required';
    }
    if (count > 10) {
      return 'Maximum 10 passengers allowed';
    }
    return null;
  }

  /// Validates location name (minimum 3 characters)
  ///
  /// [value] - The location to validate
  /// [fieldName] - The name of the field for error messages
  /// Returns error message if invalid, null otherwise
  static String? validateLocation(String? value, String fieldName) {
    final requiredError = validateRequired(value, fieldName);
    if (requiredError != null) {
      return requiredError;
    }
    return validateMinLength(value, 3, fieldName);
  }

  /// Formats a date for display
  ///
  /// [date] - The date to format
  /// [format] - The format string (default: 'MMM dd, yyyy')
  /// Returns formatted date string
  static String formatDate(DateTime date, {String format = 'MMM dd, yyyy'}) {
    return DateFormat(format).format(date);
  }

  /// Formats a time for display
  ///
  /// [time] - The time to format
  /// [format] - The format string (default: 'hh:mm a')
  /// Returns formatted time string
  static String formatTime(DateTime time, {String format = 'hh:mm a'}) {
    return DateFormat(format).format(time);
  }
}
