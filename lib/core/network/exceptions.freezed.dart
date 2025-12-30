// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'exceptions.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

T _$identity<T>(T value) => value;

final _privateConstructorUsedError = UnsupportedError(
  'It seems like you constructed your class using `MyClass._()`. This constructor is only meant to be used by freezed and you are not supposed to need it nor use it.\nPlease check the documentation here for more information: https://github.com/rrousselGit/freezed#adding-getters-and-methods-to-our-models',
);

/// @nodoc
mixin _$ServerException {
  @optionalTypeArgs
  TResult when<TResult extends Object?>({
    required TResult Function() requestCancelled,
    required TResult Function() networkError,
    required TResult Function() timeout,
    required TResult Function(int statusCode, String message) badResponse,
  }) => throw _privateConstructorUsedError;
  @optionalTypeArgs
  TResult? whenOrNull<TResult extends Object?>({
    TResult? Function()? requestCancelled,
    TResult? Function()? networkError,
    TResult? Function()? timeout,
    TResult? Function(int statusCode, String message)? badResponse,
  }) => throw _privateConstructorUsedError;
  @optionalTypeArgs
  TResult maybeWhen<TResult extends Object?>({
    TResult Function()? requestCancelled,
    TResult Function()? networkError,
    TResult Function()? timeout,
    TResult Function(int statusCode, String message)? badResponse,
    required TResult orElse(),
  }) => throw _privateConstructorUsedError;
  @optionalTypeArgs
  TResult map<TResult extends Object?>({
    required TResult Function(_RequestCancelled value) requestCancelled,
    required TResult Function(_NetworkError value) networkError,
    required TResult Function(_Timeout value) timeout,
    required TResult Function(_BadResponse value) badResponse,
  }) => throw _privateConstructorUsedError;
  @optionalTypeArgs
  TResult? mapOrNull<TResult extends Object?>({
    TResult? Function(_RequestCancelled value)? requestCancelled,
    TResult? Function(_NetworkError value)? networkError,
    TResult? Function(_Timeout value)? timeout,
    TResult? Function(_BadResponse value)? badResponse,
  }) => throw _privateConstructorUsedError;
  @optionalTypeArgs
  TResult maybeMap<TResult extends Object?>({
    TResult Function(_RequestCancelled value)? requestCancelled,
    TResult Function(_NetworkError value)? networkError,
    TResult Function(_Timeout value)? timeout,
    TResult Function(_BadResponse value)? badResponse,
    required TResult orElse(),
  }) => throw _privateConstructorUsedError;
}

/// @nodoc
abstract class $ServerExceptionCopyWith<$Res> {
  factory $ServerExceptionCopyWith(
    ServerException value,
    $Res Function(ServerException) then,
  ) = _$ServerExceptionCopyWithImpl<$Res, ServerException>;
}

/// @nodoc
class _$ServerExceptionCopyWithImpl<$Res, $Val extends ServerException>
    implements $ServerExceptionCopyWith<$Res> {
  _$ServerExceptionCopyWithImpl(this._value, this._then);

  // ignore: unused_field
  final $Val _value;
  // ignore: unused_field
  final $Res Function($Val) _then;

  /// Create a copy of ServerException
  /// with the given fields replaced by the non-null parameter values.
}

/// @nodoc
abstract class _$$RequestCancelledImplCopyWith<$Res> {
  factory _$$RequestCancelledImplCopyWith(
    _$RequestCancelledImpl value,
    $Res Function(_$RequestCancelledImpl) then,
  ) = __$$RequestCancelledImplCopyWithImpl<$Res>;
}

/// @nodoc
class __$$RequestCancelledImplCopyWithImpl<$Res>
    extends _$ServerExceptionCopyWithImpl<$Res, _$RequestCancelledImpl>
    implements _$$RequestCancelledImplCopyWith<$Res> {
  __$$RequestCancelledImplCopyWithImpl(
    _$RequestCancelledImpl _value,
    $Res Function(_$RequestCancelledImpl) _then,
  ) : super(_value, _then);

  /// Create a copy of ServerException
  /// with the given fields replaced by the non-null parameter values.
}

/// @nodoc

class _$RequestCancelledImpl implements _RequestCancelled {
  const _$RequestCancelledImpl();

  @override
  String toString() {
    return 'ServerException.requestCancelled()';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType && other is _$RequestCancelledImpl);
  }

  @override
  int get hashCode => runtimeType.hashCode;

  @override
  @optionalTypeArgs
  TResult when<TResult extends Object?>({
    required TResult Function() requestCancelled,
    required TResult Function() networkError,
    required TResult Function() timeout,
    required TResult Function(int statusCode, String message) badResponse,
  }) {
    return requestCancelled();
  }

  @override
  @optionalTypeArgs
  TResult? whenOrNull<TResult extends Object?>({
    TResult? Function()? requestCancelled,
    TResult? Function()? networkError,
    TResult? Function()? timeout,
    TResult? Function(int statusCode, String message)? badResponse,
  }) {
    return requestCancelled?.call();
  }

  @override
  @optionalTypeArgs
  TResult maybeWhen<TResult extends Object?>({
    TResult Function()? requestCancelled,
    TResult Function()? networkError,
    TResult Function()? timeout,
    TResult Function(int statusCode, String message)? badResponse,
    required TResult orElse(),
  }) {
    if (requestCancelled != null) {
      return requestCancelled();
    }
    return orElse();
  }

  @override
  @optionalTypeArgs
  TResult map<TResult extends Object?>({
    required TResult Function(_RequestCancelled value) requestCancelled,
    required TResult Function(_NetworkError value) networkError,
    required TResult Function(_Timeout value) timeout,
    required TResult Function(_BadResponse value) badResponse,
  }) {
    return requestCancelled(this);
  }

  @override
  @optionalTypeArgs
  TResult? mapOrNull<TResult extends Object?>({
    TResult? Function(_RequestCancelled value)? requestCancelled,
    TResult? Function(_NetworkError value)? networkError,
    TResult? Function(_Timeout value)? timeout,
    TResult? Function(_BadResponse value)? badResponse,
  }) {
    return requestCancelled?.call(this);
  }

  @override
  @optionalTypeArgs
  TResult maybeMap<TResult extends Object?>({
    TResult Function(_RequestCancelled value)? requestCancelled,
    TResult Function(_NetworkError value)? networkError,
    TResult Function(_Timeout value)? timeout,
    TResult Function(_BadResponse value)? badResponse,
    required TResult orElse(),
  }) {
    if (requestCancelled != null) {
      return requestCancelled(this);
    }
    return orElse();
  }
}

abstract class _RequestCancelled implements ServerException {
  const factory _RequestCancelled() = _$RequestCancelledImpl;
}

/// @nodoc
abstract class _$$NetworkErrorImplCopyWith<$Res> {
  factory _$$NetworkErrorImplCopyWith(
    _$NetworkErrorImpl value,
    $Res Function(_$NetworkErrorImpl) then,
  ) = __$$NetworkErrorImplCopyWithImpl<$Res>;
}

/// @nodoc
class __$$NetworkErrorImplCopyWithImpl<$Res>
    extends _$ServerExceptionCopyWithImpl<$Res, _$NetworkErrorImpl>
    implements _$$NetworkErrorImplCopyWith<$Res> {
  __$$NetworkErrorImplCopyWithImpl(
    _$NetworkErrorImpl _value,
    $Res Function(_$NetworkErrorImpl) _then,
  ) : super(_value, _then);

  /// Create a copy of ServerException
  /// with the given fields replaced by the non-null parameter values.
}

/// @nodoc

class _$NetworkErrorImpl implements _NetworkError {
  const _$NetworkErrorImpl();

  @override
  String toString() {
    return 'ServerException.networkError()';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType && other is _$NetworkErrorImpl);
  }

  @override
  int get hashCode => runtimeType.hashCode;

  @override
  @optionalTypeArgs
  TResult when<TResult extends Object?>({
    required TResult Function() requestCancelled,
    required TResult Function() networkError,
    required TResult Function() timeout,
    required TResult Function(int statusCode, String message) badResponse,
  }) {
    return networkError();
  }

  @override
  @optionalTypeArgs
  TResult? whenOrNull<TResult extends Object?>({
    TResult? Function()? requestCancelled,
    TResult? Function()? networkError,
    TResult? Function()? timeout,
    TResult? Function(int statusCode, String message)? badResponse,
  }) {
    return networkError?.call();
  }

  @override
  @optionalTypeArgs
  TResult maybeWhen<TResult extends Object?>({
    TResult Function()? requestCancelled,
    TResult Function()? networkError,
    TResult Function()? timeout,
    TResult Function(int statusCode, String message)? badResponse,
    required TResult orElse(),
  }) {
    if (networkError != null) {
      return networkError();
    }
    return orElse();
  }

  @override
  @optionalTypeArgs
  TResult map<TResult extends Object?>({
    required TResult Function(_RequestCancelled value) requestCancelled,
    required TResult Function(_NetworkError value) networkError,
    required TResult Function(_Timeout value) timeout,
    required TResult Function(_BadResponse value) badResponse,
  }) {
    return networkError(this);
  }

  @override
  @optionalTypeArgs
  TResult? mapOrNull<TResult extends Object?>({
    TResult? Function(_RequestCancelled value)? requestCancelled,
    TResult? Function(_NetworkError value)? networkError,
    TResult? Function(_Timeout value)? timeout,
    TResult? Function(_BadResponse value)? badResponse,
  }) {
    return networkError?.call(this);
  }

  @override
  @optionalTypeArgs
  TResult maybeMap<TResult extends Object?>({
    TResult Function(_RequestCancelled value)? requestCancelled,
    TResult Function(_NetworkError value)? networkError,
    TResult Function(_Timeout value)? timeout,
    TResult Function(_BadResponse value)? badResponse,
    required TResult orElse(),
  }) {
    if (networkError != null) {
      return networkError(this);
    }
    return orElse();
  }
}

abstract class _NetworkError implements ServerException {
  const factory _NetworkError() = _$NetworkErrorImpl;
}

/// @nodoc
abstract class _$$TimeoutImplCopyWith<$Res> {
  factory _$$TimeoutImplCopyWith(
    _$TimeoutImpl value,
    $Res Function(_$TimeoutImpl) then,
  ) = __$$TimeoutImplCopyWithImpl<$Res>;
}

/// @nodoc
class __$$TimeoutImplCopyWithImpl<$Res>
    extends _$ServerExceptionCopyWithImpl<$Res, _$TimeoutImpl>
    implements _$$TimeoutImplCopyWith<$Res> {
  __$$TimeoutImplCopyWithImpl(
    _$TimeoutImpl _value,
    $Res Function(_$TimeoutImpl) _then,
  ) : super(_value, _then);

  /// Create a copy of ServerException
  /// with the given fields replaced by the non-null parameter values.
}

/// @nodoc

class _$TimeoutImpl implements _Timeout {
  const _$TimeoutImpl();

  @override
  String toString() {
    return 'ServerException.timeout()';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType && other is _$TimeoutImpl);
  }

  @override
  int get hashCode => runtimeType.hashCode;

  @override
  @optionalTypeArgs
  TResult when<TResult extends Object?>({
    required TResult Function() requestCancelled,
    required TResult Function() networkError,
    required TResult Function() timeout,
    required TResult Function(int statusCode, String message) badResponse,
  }) {
    return timeout();
  }

  @override
  @optionalTypeArgs
  TResult? whenOrNull<TResult extends Object?>({
    TResult? Function()? requestCancelled,
    TResult? Function()? networkError,
    TResult? Function()? timeout,
    TResult? Function(int statusCode, String message)? badResponse,
  }) {
    return timeout?.call();
  }

  @override
  @optionalTypeArgs
  TResult maybeWhen<TResult extends Object?>({
    TResult Function()? requestCancelled,
    TResult Function()? networkError,
    TResult Function()? timeout,
    TResult Function(int statusCode, String message)? badResponse,
    required TResult orElse(),
  }) {
    if (timeout != null) {
      return timeout();
    }
    return orElse();
  }

  @override
  @optionalTypeArgs
  TResult map<TResult extends Object?>({
    required TResult Function(_RequestCancelled value) requestCancelled,
    required TResult Function(_NetworkError value) networkError,
    required TResult Function(_Timeout value) timeout,
    required TResult Function(_BadResponse value) badResponse,
  }) {
    return timeout(this);
  }

  @override
  @optionalTypeArgs
  TResult? mapOrNull<TResult extends Object?>({
    TResult? Function(_RequestCancelled value)? requestCancelled,
    TResult? Function(_NetworkError value)? networkError,
    TResult? Function(_Timeout value)? timeout,
    TResult? Function(_BadResponse value)? badResponse,
  }) {
    return timeout?.call(this);
  }

  @override
  @optionalTypeArgs
  TResult maybeMap<TResult extends Object?>({
    TResult Function(_RequestCancelled value)? requestCancelled,
    TResult Function(_NetworkError value)? networkError,
    TResult Function(_Timeout value)? timeout,
    TResult Function(_BadResponse value)? badResponse,
    required TResult orElse(),
  }) {
    if (timeout != null) {
      return timeout(this);
    }
    return orElse();
  }
}

abstract class _Timeout implements ServerException {
  const factory _Timeout() = _$TimeoutImpl;
}

/// @nodoc
abstract class _$$BadResponseImplCopyWith<$Res> {
  factory _$$BadResponseImplCopyWith(
    _$BadResponseImpl value,
    $Res Function(_$BadResponseImpl) then,
  ) = __$$BadResponseImplCopyWithImpl<$Res>;
  @useResult
  $Res call({int statusCode, String message});
}

/// @nodoc
class __$$BadResponseImplCopyWithImpl<$Res>
    extends _$ServerExceptionCopyWithImpl<$Res, _$BadResponseImpl>
    implements _$$BadResponseImplCopyWith<$Res> {
  __$$BadResponseImplCopyWithImpl(
    _$BadResponseImpl _value,
    $Res Function(_$BadResponseImpl) _then,
  ) : super(_value, _then);

  /// Create a copy of ServerException
  /// with the given fields replaced by the non-null parameter values.
  @pragma('vm:prefer-inline')
  @override
  $Res call({Object? statusCode = null, Object? message = null}) {
    return _then(
      _$BadResponseImpl(
        statusCode: null == statusCode
            ? _value.statusCode
            : statusCode // ignore: cast_nullable_to_non_nullable
                  as int,
        message: null == message
            ? _value.message
            : message // ignore: cast_nullable_to_non_nullable
                  as String,
      ),
    );
  }
}

/// @nodoc

class _$BadResponseImpl implements _BadResponse {
  const _$BadResponseImpl({required this.statusCode, required this.message});

  @override
  final int statusCode;
  @override
  final String message;

  @override
  String toString() {
    return 'ServerException.badResponse(statusCode: $statusCode, message: $message)';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType &&
            other is _$BadResponseImpl &&
            (identical(other.statusCode, statusCode) ||
                other.statusCode == statusCode) &&
            (identical(other.message, message) || other.message == message));
  }

  @override
  int get hashCode => Object.hash(runtimeType, statusCode, message);

  /// Create a copy of ServerException
  /// with the given fields replaced by the non-null parameter values.
  @JsonKey(includeFromJson: false, includeToJson: false)
  @override
  @pragma('vm:prefer-inline')
  _$$BadResponseImplCopyWith<_$BadResponseImpl> get copyWith =>
      __$$BadResponseImplCopyWithImpl<_$BadResponseImpl>(this, _$identity);

  @override
  @optionalTypeArgs
  TResult when<TResult extends Object?>({
    required TResult Function() requestCancelled,
    required TResult Function() networkError,
    required TResult Function() timeout,
    required TResult Function(int statusCode, String message) badResponse,
  }) {
    return badResponse(statusCode, message);
  }

  @override
  @optionalTypeArgs
  TResult? whenOrNull<TResult extends Object?>({
    TResult? Function()? requestCancelled,
    TResult? Function()? networkError,
    TResult? Function()? timeout,
    TResult? Function(int statusCode, String message)? badResponse,
  }) {
    return badResponse?.call(statusCode, message);
  }

  @override
  @optionalTypeArgs
  TResult maybeWhen<TResult extends Object?>({
    TResult Function()? requestCancelled,
    TResult Function()? networkError,
    TResult Function()? timeout,
    TResult Function(int statusCode, String message)? badResponse,
    required TResult orElse(),
  }) {
    if (badResponse != null) {
      return badResponse(statusCode, message);
    }
    return orElse();
  }

  @override
  @optionalTypeArgs
  TResult map<TResult extends Object?>({
    required TResult Function(_RequestCancelled value) requestCancelled,
    required TResult Function(_NetworkError value) networkError,
    required TResult Function(_Timeout value) timeout,
    required TResult Function(_BadResponse value) badResponse,
  }) {
    return badResponse(this);
  }

  @override
  @optionalTypeArgs
  TResult? mapOrNull<TResult extends Object?>({
    TResult? Function(_RequestCancelled value)? requestCancelled,
    TResult? Function(_NetworkError value)? networkError,
    TResult? Function(_Timeout value)? timeout,
    TResult? Function(_BadResponse value)? badResponse,
  }) {
    return badResponse?.call(this);
  }

  @override
  @optionalTypeArgs
  TResult maybeMap<TResult extends Object?>({
    TResult Function(_RequestCancelled value)? requestCancelled,
    TResult Function(_NetworkError value)? networkError,
    TResult Function(_Timeout value)? timeout,
    TResult Function(_BadResponse value)? badResponse,
    required TResult orElse(),
  }) {
    if (badResponse != null) {
      return badResponse(this);
    }
    return orElse();
  }
}

abstract class _BadResponse implements ServerException {
  const factory _BadResponse({
    required final int statusCode,
    required final String message,
  }) = _$BadResponseImpl;

  int get statusCode;
  String get message;

  /// Create a copy of ServerException
  /// with the given fields replaced by the non-null parameter values.
  @JsonKey(includeFromJson: false, includeToJson: false)
  _$$BadResponseImplCopyWith<_$BadResponseImpl> get copyWith =>
      throw _privateConstructorUsedError;
}
