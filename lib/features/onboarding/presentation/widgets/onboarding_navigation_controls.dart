import 'package:flutter/material.dart';

/// Widget for onboarding navigation controls with sophisticated animations
/// Features press animations, ripple effects, and smooth transitions
class OnboardingNavigationControls extends StatelessWidget {
  final bool isFirstStep;
  final bool isLastStep;
  final VoidCallback onNext;
  final VoidCallback onPrevious;
  final VoidCallback onSkip;
  final VoidCallback onComplete;

  const OnboardingNavigationControls({
    super.key,
    required this.isFirstStep,
    required this.isLastStep,
    required this.onNext,
    required this.onPrevious,
    required this.onSkip,
    required this.onComplete,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
      child: Row(
        children: [
          const SizedBox(width: 16),
          Expanded(
            flex: isFirstStep ? 2 : 1,
            child: _AnimatedNextButton(isLastStep: isLastStep, onPressed: isLastStep ? onComplete : onNext),
          ),
        ],
      ),
    );
  }
}

/// Animated next/complete button with press and ripple effects
class _AnimatedNextButton extends StatefulWidget {
  final bool isLastStep;
  final VoidCallback onPressed;

  const _AnimatedNextButton({required this.isLastStep, required this.onPressed});

  @override
  State<_AnimatedNextButton> createState() => _AnimatedNextButtonState();
}

class _AnimatedNextButtonState extends State<_AnimatedNextButton> with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _scaleAnimation;
  late Animation<double> _shadowAnimation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(duration: const Duration(milliseconds: 200), vsync: this);
    _scaleAnimation = Tween<double>(
      begin: 1.0,
      end: 0.96,
    ).animate(CurvedAnimation(parent: _controller, curve: Curves.easeInOut));
    _shadowAnimation = Tween<double>(begin: 4.0, end: 2.0).animate(_controller);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _handleTapDown() {
    _controller.forward();
  }

  void _handleTapUp() {
    _controller.reverse();
    widget.onPressed();
  }

  void _handleTapCancel() {
    _controller.reverse();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return GestureDetector(
      onTapDown: (_) => _handleTapDown(),
      onTapUp: (_) => _handleTapUp(),
      onTapCancel: _handleTapCancel,
      child: AnimatedBuilder(
        animation: _controller,
        builder: (context, child) {
          return Transform.scale(
            scale: _scaleAnimation.value,
            child: widget.isLastStep
                ? Container(
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(12),
                      boxShadow: [
                        BoxShadow(
                          color: theme.colorScheme.primary.withOpacity(0.3),
                          blurRadius: _shadowAnimation.value * 2,
                          offset: Offset(0, _shadowAnimation.value),
                        ),
                      ],
                    ),
                    child: ElevatedButton(
                      onPressed: widget.onPressed,
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                        elevation: 0,
                        foregroundColor: theme.colorScheme.primary,
                        backgroundColor: Colors.white,
                        shadowColor: Colors.transparent,
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text('Let\'s Go', style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 16)),
                          if (!widget.isLastStep) ...[
                            const SizedBox(width: 8),
                            AnimatedBuilder(
                              animation: _controller,
                              builder: (context, child) {
                                return Transform.translate(offset: Offset(4 * _controller.value, 0), child: child);
                              },
                              child: const Icon(Icons.arrow_forward_ios, size: 16),
                            ),
                          ],
                        ],
                      ),
                    ),
                  )
                : Align(
                    alignment: Alignment.centerRight,
                    child: Container(
                      decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle),
                      child: IconButton(
                        onPressed: widget.onPressed,
                        icon: const Icon(Icons.arrow_forward_ios, size: 16),
                        color: theme.colorScheme.primary,
                      ),
                    ),
                  ),
          );
        },
      ),
    );
  }
}
