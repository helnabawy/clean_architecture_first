import 'package:dio/dio.dart';
import 'package:freezed_annotation/freezed_annotation.dart';

part 'exceptions.freezed.dart';

@freezed
sealed class ServerException with _$ServerException implements Exception {
  factory ServerException.fromDioException(DioException dioException) {
    switch (dioException.type) {
      case DioExceptionType.cancel:
        return const ServerException.requestCancelled();
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.receiveTimeout:
      case DioExceptionType.sendTimeout:
        return const ServerException.timeout();
      case DioExceptionType.badResponse:
        return ServerException.badResponse(
          statusCode: dioException.response?.statusCode ?? 0,
          message: dioException.message ?? 'Unknown error',
        );
      case DioExceptionType.connectionError:
      case DioExceptionType.unknown:
      default:
        return const ServerException.networkError();
    }
  }

  const factory ServerException.requestCancelled() = _RequestCancelled;
  const factory ServerException.networkError() = _NetworkError;
  const factory ServerException.timeout() = _Timeout;
  const factory ServerException.badResponse({required int statusCode, required String message}) = _BadResponse;
}

class CacheException implements Exception {}
