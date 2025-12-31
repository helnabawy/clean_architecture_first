import 'package:dio/dio.dart';
import 'package:freezed_annotation/freezed_annotation.dart';

part 'exceptions.freezed.dart';

@freezed
sealed class ServerException with _$ServerException implements Exception {
  const ServerException._(); // Private constructor for sealed class

  factory ServerException.fromDioException(DioException dioException) {
    switch (dioException.type) {
      case DioExceptionType.cancel:
        return const ServerException.requestCancelled(message: 'Request Cancelled', statusCode: 0);
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.receiveTimeout:
      case DioExceptionType.sendTimeout:
        return const ServerException.timeout(message: 'Connection Timeout', statusCode: 0);
      case DioExceptionType.badResponse:
        return ServerException.badResponse(
          statusCode: dioException.response?.statusCode ?? 0,
          message: dioException.message ?? 'Unknown error',
        );
      case DioExceptionType.connectionError:
      case DioExceptionType.unknown:
      default:
        return const ServerException.networkError(message: 'Network Error', statusCode: 0);
    }
  }

  const factory ServerException.requestCancelled({required String message, required int statusCode}) =
      _RequestCancelled;
  const factory ServerException.networkError({required String message, required int statusCode}) = _NetworkError;
  const factory ServerException.timeout({required String message, required int statusCode}) = _Timeout;
  const factory ServerException.badResponse({required int statusCode, required String message}) = _BadResponse;
}

class CacheException implements Exception {}
