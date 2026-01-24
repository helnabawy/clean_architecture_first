import 'package:flutter_test/flutter_test.dart';
import 'package:wt_mobile/features/booking_history/data/models/booking_retrieval_params_model.dart';
import 'package:wt_mobile/features/booking_history/domain/entities/booking_retrieval_params.dart';

void main() {
  group('BookingRetrievalParamsModel', () {
    final tModel = BookingRetrievalParamsModel(bookingReference: 'ABC123', emailOrPhone: 'test@example.com');

    final tJson = {'bookingReference': 'ABC123', 'emailOrPhone': 'test@example.com'};

    final tEntity = BookingRetrievalParams(bookingReference: 'ABC123', emailOrPhone: 'test@example.com');

    test('should create model from JSON correctly', () {
      // act
      final result = BookingRetrievalParamsModel.fromJson(tJson);

      // assert
      expect(result.bookingReference, tModel.bookingReference);
      expect(result.emailOrPhone, tModel.emailOrPhone);
    });

    test('should convert model to JSON correctly', () {
      // act
      final result = tModel.toJson();

      // assert
      expect(result, tJson);
    });

    test('should convert model to entity correctly', () {
      // act
      final result = tModel.toEntity();

      // assert
      expect(result, tEntity);
      expect(result.bookingReference, tModel.bookingReference);
      expect(result.emailOrPhone, tModel.emailOrPhone);
    });

    test('should create model from entity correctly', () {
      // act
      final result = BookingRetrievalParamsModel.fromEntity(tEntity);

      // assert
      expect(result, tModel);
    });

    test('should handle email format', () {
      // arrange
      final emailJson = {'bookingReference': 'ABC123', 'emailOrPhone': 'user@example.com'};

      // act
      final result = BookingRetrievalParamsModel.fromJson(emailJson);

      // assert
      expect(result.emailOrPhone, 'user@example.com');
    });

    test('should handle phone format', () {
      // arrange
      final phoneJson = {'bookingReference': 'ABC123', 'emailOrPhone': '+201234567890'};

      // act
      final result = BookingRetrievalParamsModel.fromJson(phoneJson);

      // assert
      expect(result.emailOrPhone, '+201234567890');
    });

    test('should handle different booking references', () {
      // arrange
      final referenceJson = {'bookingReference': 'XYZ789', 'emailOrPhone': 'test@example.com'};

      // act
      final result = BookingRetrievalParamsModel.fromJson(referenceJson);

      // assert
      expect(result.bookingReference, 'XYZ789');
    });

    test('should handle numeric email or phone', () {
      // arrange
      final numericJson = {'bookingReference': 'ABC123', 'emailOrPhone': '201234567890'};

      // act
      final result = BookingRetrievalParamsModel.fromJson(numericJson);

      // assert
      expect(result.emailOrPhone, '201234567890');
    });

    test('should handle alphanumeric booking reference', () {
      // arrange
      final alphanumericJson = {'bookingReference': 'AB123CD', 'emailOrPhone': 'test@example.com'};

      // act
      final result = BookingRetrievalParamsModel.fromJson(alphanumericJson);

      // assert
      expect(result.bookingReference, 'AB123CD');
    });

    test('should handle empty strings in JSON', () {
      // arrange
      final emptyJson = {'bookingReference': '', 'emailOrPhone': ''};

      // act
      final result = BookingRetrievalParamsModel.fromJson(emptyJson);

      // assert
      expect(result.bookingReference, '');
      expect(result.emailOrPhone, '');
    });
  });
}
