import 'package:clean_architecture_first/core/constants/app_constants.dart';
import 'package:clean_architecture_first/core/network/base_network_client.dart';
import 'package:clean_architecture_first/core/network/exceptions.dart';
import 'package:clean_architecture_first/core/network/failure.dart';
import 'package:clean_architecture_first/core/interfaces/base_result.dart';
import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:dartz/dartz.dart';

class DioClient implements BaseNetworkClient {
  late final Dio _dio;

  DioClient() {
    _dio = Dio(
      BaseOptions(
        baseUrl: AppConstants.baseUrl,
        connectTimeout: const Duration(milliseconds: 5000),
        receiveTimeout: const Duration(milliseconds: 5000),
        headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
      ),
    );

    // Add interceptors for logging in debug mode
    if (kDebugMode) {
      _dio.interceptors.add(
        LogInterceptor(requestBody: true, responseBody: true, requestHeader: true, responseHeader: false, error: true),
      );
    }
  }

  @override
  Future<Result<Response>> get(String url, {Map<String, dynamic>? queryParameters, Options? options}) async {
    try {
      final response = await _dio.get(url, queryParameters: queryParameters, options: options);
      return Right(response);
    } on DioException catch (e) {
      final serverException = ServerException.fromDioException(e);
      return Left(
        serverException.when(
          requestCancelled: (message, statusCode) => ServerFailure(message, statusCode),
          networkError: (message, statusCode) => NetworkFailure(message),
          timeout: (message, statusCode) => ServerFailure(message, statusCode),
          badResponse: (statusCode, message) => ServerFailure(message, statusCode),
        ),
      );
    } on Exception catch (e) {
      return Left(NetworkFailure(e.toString()));
    }
  }

  @override
  Future<Result<Response>> post(
    String url, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    try {
      final response = await _dio.post(url, data: data, queryParameters: queryParameters, options: options);
      return Right(response);
    } on DioException catch (e) {
      final serverException = ServerException.fromDioException(e);
      return Left(
        serverException.when(
          requestCancelled: (message, statusCode) => ServerFailure(message, statusCode),
          networkError: (message, statusCode) => NetworkFailure(message),
          timeout: (message, statusCode) => ServerFailure(message, statusCode),
          badResponse: (statusCode, message) => ServerFailure(message, statusCode),
        ),
      );
    } on Exception catch (e) {
      return Left(NetworkFailure(e.toString()));
    }
  }
}
