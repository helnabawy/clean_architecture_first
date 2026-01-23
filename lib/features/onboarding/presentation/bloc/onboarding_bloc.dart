import 'package:flutter/foundation.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../../domain/usecases/complete_onboarding.dart';
import '../../domain/usecases/get_onboarding_steps.dart';
import '../../domain/usecases/skip_onboarding.dart';
import 'onboarding_event.dart';
import 'onboarding_state.dart';

/// BLoC for managing onboarding state
class OnboardingBloc extends Bloc<OnboardingEvent, OnboardingState> {
  final GetOnboardingStepsUseCase getOnboardingSteps;
  final CompleteOnboardingUseCase completeOnboarding;
  final SkipOnboardingUseCase skipOnboarding;

  OnboardingBloc({required this.getOnboardingSteps, required this.completeOnboarding, required this.skipOnboarding})
    : super(const OnboardingInitial()) {
    on<LoadOnboardingSteps>(_onLoadOnboardingSteps);
    on<NextStep>(_onNextStep);
    on<PreviousStep>(_onPreviousStep);
    on<CompleteOnboarding>(_onCompleteOnboarding);
    on<SkipOnboarding>(_onSkipOnboarding);
    on<JumpToStep>(_onJumpToStep);
  }

  /// Handles loading onboarding steps
  Future<void> _onLoadOnboardingSteps(LoadOnboardingSteps event, Emitter<OnboardingState> emit) async {
    try {
      debugPrint('DEBUG: OnboardingBloc - Loading onboarding steps');
      emit(const OnboardingLoading());
      debugPrint('DEBUG: OnboardingBloc - Emitted OnboardingLoading');
      final steps = await getOnboardingSteps();
      debugPrint('DEBUG: OnboardingBloc - Loaded ${steps.length} steps');
      emit(OnboardingLoaded(steps: steps));
      debugPrint('DEBUG: OnboardingBloc - Emitted OnboardingLoaded');
    } catch (e) {
      debugPrint('DEBUG: OnboardingBloc - Error loading steps: $e');
      emit(OnboardingError('Failed to load onboarding steps: $e'));
    }
  }

  /// Handles navigating to the next step
  void _onNextStep(NextStep event, Emitter<OnboardingState> emit) {
    if (state is OnboardingLoaded) {
      final currentState = state as OnboardingLoaded;
      if (!currentState.isLastStep) {
        emit(currentState.copyWith(currentStepIndex: currentState.currentStepIndex + 1));
      }
    }
  }

  /// Handles navigating to the previous step
  void _onPreviousStep(PreviousStep event, Emitter<OnboardingState> emit) {
    if (state is OnboardingLoaded) {
      final currentState = state as OnboardingLoaded;
      if (!currentState.isFirstStep) {
        emit(currentState.copyWith(currentStepIndex: currentState.currentStepIndex - 1));
      }
    }
  }

  /// Handles completing onboarding
  Future<void> _onCompleteOnboarding(CompleteOnboarding event, Emitter<OnboardingState> emit) async {
    try {
      await completeOnboarding();
      emit(const OnboardingCompleted());
    } catch (e) {
      emit(OnboardingError('Failed to complete onboarding: $e'));
    }
  }

  /// Handles skipping onboarding
  Future<void> _onSkipOnboarding(SkipOnboarding event, Emitter<OnboardingState> emit) async {
    try {
      await skipOnboarding();
      emit(const OnboardingCompleted());
    } catch (e) {
      emit(OnboardingError('Failed to skip onboarding: $e'));
    }
  }

  /// Handles jumping to a specific step
  void _onJumpToStep(JumpToStep event, Emitter<OnboardingState> emit) {
    if (state is OnboardingLoaded) {
      final currentState = state as OnboardingLoaded;
      if (event.stepIndex >= 0 && event.stepIndex < currentState.steps.length) {
        emit(currentState.copyWith(currentStepIndex: event.stepIndex));
      }
    }
  }
}
