// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'exceptions.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// dart format off
T _$identity<T>(T value) => value;
/// @nodoc
mixin _$ServerException {

 String get message; int get statusCode;
/// Create a copy of ServerException
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ServerExceptionCopyWith<ServerException> get copyWith => _$ServerExceptionCopyWithImpl<ServerException>(this as ServerException, _$identity);



@override
bool operator ==(Object other) {
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ServerException&&(identical(other.message, message) || other.message == message)&&(identical(other.statusCode, statusCode) || other.statusCode == statusCode));
}


@override
int get hashCode => Object.hash(runtimeType,message,statusCode);

@override
String toString() {
  return 'ServerException(message: $message, statusCode: $statusCode)';
}


}

/// @nodoc
abstract mixin class $ServerExceptionCopyWith<$Res>  {
  factory $ServerExceptionCopyWith(ServerException value, $Res Function(ServerException) _then) = _$ServerExceptionCopyWithImpl;
@useResult
$Res call({
 String message, int statusCode
});




}
/// @nodoc
class _$ServerExceptionCopyWithImpl<$Res>
    implements $ServerExceptionCopyWith<$Res> {
  _$ServerExceptionCopyWithImpl(this._self, this._then);

  final ServerException _self;
  final $Res Function(ServerException) _then;

/// Create a copy of ServerException
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? message = null,Object? statusCode = null,}) {
  return _then(_self.copyWith(
message: null == message ? _self.message : message // ignore: cast_nullable_to_non_nullable
as String,statusCode: null == statusCode ? _self.statusCode : statusCode // ignore: cast_nullable_to_non_nullable
as int,
  ));
}

}


/// Adds pattern-matching-related methods to [ServerException].
extension ServerExceptionPatterns on ServerException {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>({TResult Function( _RequestCancelled value)?  requestCancelled,TResult Function( _NetworkError value)?  networkError,TResult Function( _Timeout value)?  timeout,TResult Function( _BadResponse value)?  badResponse,required TResult orElse(),}){
final _that = this;
switch (_that) {
case _RequestCancelled() when requestCancelled != null:
return requestCancelled(_that);case _NetworkError() when networkError != null:
return networkError(_that);case _Timeout() when timeout != null:
return timeout(_that);case _BadResponse() when badResponse != null:
return badResponse(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>({required TResult Function( _RequestCancelled value)  requestCancelled,required TResult Function( _NetworkError value)  networkError,required TResult Function( _Timeout value)  timeout,required TResult Function( _BadResponse value)  badResponse,}){
final _that = this;
switch (_that) {
case _RequestCancelled():
return requestCancelled(_that);case _NetworkError():
return networkError(_that);case _Timeout():
return timeout(_that);case _BadResponse():
return badResponse(_that);}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>({TResult? Function( _RequestCancelled value)?  requestCancelled,TResult? Function( _NetworkError value)?  networkError,TResult? Function( _Timeout value)?  timeout,TResult? Function( _BadResponse value)?  badResponse,}){
final _that = this;
switch (_that) {
case _RequestCancelled() when requestCancelled != null:
return requestCancelled(_that);case _NetworkError() when networkError != null:
return networkError(_that);case _Timeout() when timeout != null:
return timeout(_that);case _BadResponse() when badResponse != null:
return badResponse(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>({TResult Function( String message,  int statusCode)?  requestCancelled,TResult Function( String message,  int statusCode)?  networkError,TResult Function( String message,  int statusCode)?  timeout,TResult Function( int statusCode,  String message)?  badResponse,required TResult orElse(),}) {final _that = this;
switch (_that) {
case _RequestCancelled() when requestCancelled != null:
return requestCancelled(_that.message,_that.statusCode);case _NetworkError() when networkError != null:
return networkError(_that.message,_that.statusCode);case _Timeout() when timeout != null:
return timeout(_that.message,_that.statusCode);case _BadResponse() when badResponse != null:
return badResponse(_that.statusCode,_that.message);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>({required TResult Function( String message,  int statusCode)  requestCancelled,required TResult Function( String message,  int statusCode)  networkError,required TResult Function( String message,  int statusCode)  timeout,required TResult Function( int statusCode,  String message)  badResponse,}) {final _that = this;
switch (_that) {
case _RequestCancelled():
return requestCancelled(_that.message,_that.statusCode);case _NetworkError():
return networkError(_that.message,_that.statusCode);case _Timeout():
return timeout(_that.message,_that.statusCode);case _BadResponse():
return badResponse(_that.statusCode,_that.message);}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>({TResult? Function( String message,  int statusCode)?  requestCancelled,TResult? Function( String message,  int statusCode)?  networkError,TResult? Function( String message,  int statusCode)?  timeout,TResult? Function( int statusCode,  String message)?  badResponse,}) {final _that = this;
switch (_that) {
case _RequestCancelled() when requestCancelled != null:
return requestCancelled(_that.message,_that.statusCode);case _NetworkError() when networkError != null:
return networkError(_that.message,_that.statusCode);case _Timeout() when timeout != null:
return timeout(_that.message,_that.statusCode);case _BadResponse() when badResponse != null:
return badResponse(_that.statusCode,_that.message);case _:
  return null;

}
}

}

/// @nodoc


class _RequestCancelled extends ServerException {
  const _RequestCancelled({required this.message, required this.statusCode}): super._();
  

@override final  String message;
@override final  int statusCode;

/// Create a copy of ServerException
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$RequestCancelledCopyWith<_RequestCancelled> get copyWith => __$RequestCancelledCopyWithImpl<_RequestCancelled>(this, _$identity);



@override
bool operator ==(Object other) {
  return identical(this, other) || (other.runtimeType == runtimeType&&other is _RequestCancelled&&(identical(other.message, message) || other.message == message)&&(identical(other.statusCode, statusCode) || other.statusCode == statusCode));
}


@override
int get hashCode => Object.hash(runtimeType,message,statusCode);

@override
String toString() {
  return 'ServerException.requestCancelled(message: $message, statusCode: $statusCode)';
}


}

/// @nodoc
abstract mixin class _$RequestCancelledCopyWith<$Res> implements $ServerExceptionCopyWith<$Res> {
  factory _$RequestCancelledCopyWith(_RequestCancelled value, $Res Function(_RequestCancelled) _then) = __$RequestCancelledCopyWithImpl;
@override @useResult
$Res call({
 String message, int statusCode
});




}
/// @nodoc
class __$RequestCancelledCopyWithImpl<$Res>
    implements _$RequestCancelledCopyWith<$Res> {
  __$RequestCancelledCopyWithImpl(this._self, this._then);

  final _RequestCancelled _self;
  final $Res Function(_RequestCancelled) _then;

/// Create a copy of ServerException
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? message = null,Object? statusCode = null,}) {
  return _then(_RequestCancelled(
message: null == message ? _self.message : message // ignore: cast_nullable_to_non_nullable
as String,statusCode: null == statusCode ? _self.statusCode : statusCode // ignore: cast_nullable_to_non_nullable
as int,
  ));
}


}

/// @nodoc


class _NetworkError extends ServerException {
  const _NetworkError({required this.message, required this.statusCode}): super._();
  

@override final  String message;
@override final  int statusCode;

/// Create a copy of ServerException
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$NetworkErrorCopyWith<_NetworkError> get copyWith => __$NetworkErrorCopyWithImpl<_NetworkError>(this, _$identity);



@override
bool operator ==(Object other) {
  return identical(this, other) || (other.runtimeType == runtimeType&&other is _NetworkError&&(identical(other.message, message) || other.message == message)&&(identical(other.statusCode, statusCode) || other.statusCode == statusCode));
}


@override
int get hashCode => Object.hash(runtimeType,message,statusCode);

@override
String toString() {
  return 'ServerException.networkError(message: $message, statusCode: $statusCode)';
}


}

/// @nodoc
abstract mixin class _$NetworkErrorCopyWith<$Res> implements $ServerExceptionCopyWith<$Res> {
  factory _$NetworkErrorCopyWith(_NetworkError value, $Res Function(_NetworkError) _then) = __$NetworkErrorCopyWithImpl;
@override @useResult
$Res call({
 String message, int statusCode
});




}
/// @nodoc
class __$NetworkErrorCopyWithImpl<$Res>
    implements _$NetworkErrorCopyWith<$Res> {
  __$NetworkErrorCopyWithImpl(this._self, this._then);

  final _NetworkError _self;
  final $Res Function(_NetworkError) _then;

/// Create a copy of ServerException
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? message = null,Object? statusCode = null,}) {
  return _then(_NetworkError(
message: null == message ? _self.message : message // ignore: cast_nullable_to_non_nullable
as String,statusCode: null == statusCode ? _self.statusCode : statusCode // ignore: cast_nullable_to_non_nullable
as int,
  ));
}


}

/// @nodoc


class _Timeout extends ServerException {
  const _Timeout({required this.message, required this.statusCode}): super._();
  

@override final  String message;
@override final  int statusCode;

/// Create a copy of ServerException
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$TimeoutCopyWith<_Timeout> get copyWith => __$TimeoutCopyWithImpl<_Timeout>(this, _$identity);



@override
bool operator ==(Object other) {
  return identical(this, other) || (other.runtimeType == runtimeType&&other is _Timeout&&(identical(other.message, message) || other.message == message)&&(identical(other.statusCode, statusCode) || other.statusCode == statusCode));
}


@override
int get hashCode => Object.hash(runtimeType,message,statusCode);

@override
String toString() {
  return 'ServerException.timeout(message: $message, statusCode: $statusCode)';
}


}

/// @nodoc
abstract mixin class _$TimeoutCopyWith<$Res> implements $ServerExceptionCopyWith<$Res> {
  factory _$TimeoutCopyWith(_Timeout value, $Res Function(_Timeout) _then) = __$TimeoutCopyWithImpl;
@override @useResult
$Res call({
 String message, int statusCode
});




}
/// @nodoc
class __$TimeoutCopyWithImpl<$Res>
    implements _$TimeoutCopyWith<$Res> {
  __$TimeoutCopyWithImpl(this._self, this._then);

  final _Timeout _self;
  final $Res Function(_Timeout) _then;

/// Create a copy of ServerException
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? message = null,Object? statusCode = null,}) {
  return _then(_Timeout(
message: null == message ? _self.message : message // ignore: cast_nullable_to_non_nullable
as String,statusCode: null == statusCode ? _self.statusCode : statusCode // ignore: cast_nullable_to_non_nullable
as int,
  ));
}


}

/// @nodoc


class _BadResponse extends ServerException {
  const _BadResponse({required this.statusCode, required this.message}): super._();
  

@override final  int statusCode;
@override final  String message;

/// Create a copy of ServerException
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$BadResponseCopyWith<_BadResponse> get copyWith => __$BadResponseCopyWithImpl<_BadResponse>(this, _$identity);



@override
bool operator ==(Object other) {
  return identical(this, other) || (other.runtimeType == runtimeType&&other is _BadResponse&&(identical(other.statusCode, statusCode) || other.statusCode == statusCode)&&(identical(other.message, message) || other.message == message));
}


@override
int get hashCode => Object.hash(runtimeType,statusCode,message);

@override
String toString() {
  return 'ServerException.badResponse(statusCode: $statusCode, message: $message)';
}


}

/// @nodoc
abstract mixin class _$BadResponseCopyWith<$Res> implements $ServerExceptionCopyWith<$Res> {
  factory _$BadResponseCopyWith(_BadResponse value, $Res Function(_BadResponse) _then) = __$BadResponseCopyWithImpl;
@override @useResult
$Res call({
 int statusCode, String message
});




}
/// @nodoc
class __$BadResponseCopyWithImpl<$Res>
    implements _$BadResponseCopyWith<$Res> {
  __$BadResponseCopyWithImpl(this._self, this._then);

  final _BadResponse _self;
  final $Res Function(_BadResponse) _then;

/// Create a copy of ServerException
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? statusCode = null,Object? message = null,}) {
  return _then(_BadResponse(
statusCode: null == statusCode ? _self.statusCode : statusCode // ignore: cast_nullable_to_non_nullable
as int,message: null == message ? _self.message : message // ignore: cast_nullable_to_non_nullable
as String,
  ));
}


}

// dart format on
