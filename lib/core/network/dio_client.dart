import 'package:clean_architecture_first/core/constants/app_constants.dart';
import 'package:clean_architecture_first/core/network/exceptions.dart';
import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';

class DioClient {
  static final DioClient _instance = DioClient._internal();
  late final Dio dio;

  final BaseOptions _defaultOptions = BaseOptions(
    baseUrl: AppConstants.baseUrl,
    connectTimeout: Duration(milliseconds: 5000),
    receiveTimeout: Duration(milliseconds: 5000),
    headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
  );

  factory DioClient() => _instance;

  DioClient._internal() {
    dio = Dio(_defaultOptions);

    // Add interceptors for logging in debug mode
    if (kDebugMode) {
      dio.interceptors.add(
        LogInterceptor(requestBody: true, responseBody: true, requestHeader: true, responseHeader: false, error: true),
      );
    }
  }

  Future<Response> get(String url, {Map<String, dynamic>? queryParameters, Options? options}) async {
    try {
      return dio.get(url, queryParameters: queryParameters, options: options);
    } on DioException catch (e) {
      throw ServerException.fromDioException(e);
    }
  }

  Future<Response> post(String url, {dynamic data, Map<String, dynamic>? queryParameters, Options? options}) async {
    try {
      return dio.post(url, data: data, queryParameters: queryParameters, options: options);
    } on DioException catch (e) {
      throw ServerException.fromDioException(e);
    }
  }

  // Add other HTTP methods as needed (put, delete, etc.)
}
