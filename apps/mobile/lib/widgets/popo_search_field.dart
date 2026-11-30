import 'package:flutter/material.dart';

import '../theme/popo_theme.dart';

/// Reusable Purple Theme Search Field with soft fill (#EEEDF5) and pill curvature
class PopoSearchField extends StatelessWidget {
  final TextEditingController? controller;
  final ValueChanged<String>? onChanged;
  final ValueChanged<String>? onSubmitted;
  final VoidCallback? onClear;
  final String hintText;
  final bool readOnly;
  final bool autofocus;
  final VoidCallback? onTap;
  final double height;
  final EdgeInsetsGeometry padding;

  const PopoSearchField({
    super.key,
    this.controller,
    this.onChanged,
    this.onSubmitted,
    this.onClear,
    this.hintText = 'Search...',
    this.readOnly = false,
    this.autofocus = false,
    this.onTap,
    this.height = 42.0,
    this.padding = EdgeInsets.zero,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: padding,
      child: SizedBox(
        height: height,
        child: TextField(
          controller: controller,
          readOnly: readOnly,
          autofocus: autofocus,
          onTap: onTap,
          onChanged: onChanged,
          onSubmitted: onSubmitted,
          style: const TextStyle(
            color: PopoTheme.textPrimary,
            fontSize: 13,
            fontWeight: FontWeight.w500,
          ),
          decoration: InputDecoration(
            isDense: true,
            filled: true,
            fillColor: PopoTheme.searchFill,
            hintText: hintText,
            hintStyle: const TextStyle(
              color: PopoTheme.textSecondary,
              fontSize: 13,
              fontWeight: FontWeight.w400,
            ),
            prefixIcon: const Icon(
              Icons.search_rounded,
              color: PopoTheme.textSecondary,
              size: 20,
            ),
            suffixIcon:
                (controller?.text.isNotEmpty ?? false) && onClear != null
                    ? IconButton(
                        icon: const Icon(
                          Icons.cancel_rounded,
                          color: PopoTheme.textSecondary,
                          size: 16,
                        ),
                        onPressed: onClear,
                      )
                    : null,
            contentPadding:
                const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(9999),
              borderSide: BorderSide.none,
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(9999),
              borderSide: BorderSide.none,
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(9999),
              borderSide:
                  const BorderSide(color: PopoTheme.primary, width: 1.5),
            ),
          ),
        ),
      ),
    );
  }
}
