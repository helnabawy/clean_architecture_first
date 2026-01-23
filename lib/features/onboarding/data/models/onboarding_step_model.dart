import '../../domain/entities/onboarding_step.dart';

/// Model for onboarding step data
class OnboardingStepModel extends OnboardingStep {
  const OnboardingStepModel({
    required super.title,
    required super.description,
    required super.imagePath,
    super.subtitle,
  });

  /// Creates a model from a JSON map
  factory OnboardingStepModel.fromJson(Map<String, dynamic> json) {
    return OnboardingStepModel(
      title: json['title'] as String,
      description: json['description'] as String,
      imagePath: json['imagePath'] as String,
      subtitle: json['subtitle'] as String?,
    );
  }

  /// Converts the model to a JSON map
  Map<String, dynamic> toJson() {
    return {'title': title, 'description': description, 'imagePath': imagePath, 'subtitle': subtitle};
  }

  /// Converts the model to a domain entity
  OnboardingStep toEntity() {
    return OnboardingStep(title: title, description: description, imagePath: imagePath, subtitle: subtitle);
  }

  /// Creates a model from a domain entity
  factory OnboardingStepModel.fromEntity(OnboardingStep entity) {
    return OnboardingStepModel(
      title: entity.title,
      description: entity.description,
      imagePath: entity.imagePath,
      subtitle: entity.subtitle,
    );
  }
}
