import CONFIG from './config';

const shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
};

export const theme = {
  colors: CONFIG.UI.COLORS,
  fonts: CONFIG.UI.FONTS,
  spacing: CONFIG.UI.SPACING,
  borderRadius: CONFIG.UI.BORDER_RADIUS,
  shadows,
  components: {
    button: {
      primary: {
        backgroundColor: CONFIG.UI.COLORS.primary,
        borderRadius: CONFIG.UI.BORDER_RADIUS.medium,
        paddingVertical: CONFIG.UI.SPACING.md,
        paddingHorizontal: CONFIG.UI.SPACING.lg,
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.small,
      },
      secondary: {
        backgroundColor: CONFIG.UI.COLORS.secondary,
        borderRadius: CONFIG.UI.BORDER_RADIUS.medium,
        paddingVertical: CONFIG.UI.SPACING.md,
        paddingHorizontal: CONFIG.UI.SPACING.lg,
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.small,
      },
      outline: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: CONFIG.UI.COLORS.primary,
        borderRadius: CONFIG.UI.BORDER_RADIUS.medium,
        paddingVertical: CONFIG.UI.SPACING.md,
        paddingHorizontal: CONFIG.UI.SPACING.lg,
        alignItems: 'center',
        justifyContent: 'center',
      },
    },
    input: {
      default: {
        borderWidth: 1,
        borderColor: CONFIG.UI.COLORS.border,
        borderRadius: CONFIG.UI.BORDER_RADIUS.small,
        paddingVertical: CONFIG.UI.SPACING.sm,
        paddingHorizontal: CONFIG.UI.SPACING.md,
        fontSize: CONFIG.UI.FONTS.sizes.medium,
        color: CONFIG.UI.COLORS.text,
        backgroundColor: CONFIG.UI.COLORS.background,
        ...shadows.small,
      },
      focused: {
        borderColor: CONFIG.UI.COLORS.primary,
        ...shadows.medium,
      },
      error: {
        borderColor: CONFIG.UI.COLORS.error,
        ...shadows.medium,
      },
      disabled: {
        opacity: 0.6,
      },
    },
    card: {
      default: {
        backgroundColor: CONFIG.UI.COLORS.background,
        borderRadius: CONFIG.UI.BORDER_RADIUS.large,
        padding: CONFIG.UI.SPACING.md,
        ...shadows.small,
      },
      elevated: {
        backgroundColor: CONFIG.UI.COLORS.background,
        borderRadius: CONFIG.UI.BORDER_RADIUS.large,
        padding: CONFIG.UI.SPACING.md,
        ...shadows.medium,
      },
    },
    topBar: {
      default: {
        backgroundColor: CONFIG.UI.COLORS.primary,
        paddingTop: CONFIG.UI.SPACING.xl,
        paddingBottom: CONFIG.UI.SPACING.md,
        paddingHorizontal: CONFIG.UI.SPACING.md,
        ...shadows.medium,
      },
    },
  },
  
  // Typography styles
  typography: {
    h1: {
      fontSize: CONFIG.UI.FONTS.sizes.title,
      fontWeight: 'bold',
      color: CONFIG.UI.COLORS.text,
    },
    h2: {
      fontSize: CONFIG.UI.FONTS.sizes.xxlarge,
      fontWeight: 'bold',
      color: CONFIG.UI.COLORS.text,
    },
    h3: {
      fontSize: CONFIG.UI.FONTS.sizes.xlarge,
      fontWeight: '600',
      color: CONFIG.UI.COLORS.text,
    },
    body: {
      fontSize: CONFIG.UI.FONTS.sizes.medium,
      color: CONFIG.UI.COLORS.text,
    },
    bodySmall: {
      fontSize: CONFIG.UI.FONTS.sizes.small,
      color: CONFIG.UI.COLORS.textLight,
    },
    caption: {
      fontSize: CONFIG.UI.FONTS.sizes.small,
      color: CONFIG.UI.COLORS.textLight,
    },
    button: {
      fontSize: CONFIG.UI.FONTS.sizes.medium,
      fontWeight: '600',
      color: CONFIG.UI.COLORS.background,
    },
  },
};

// Helper function to get theme-aware styles
export const createStyles = (styleCreator: (theme: any) => any) => {
  return styleCreator(theme);
};

// Helper function to merge theme styles
export const mergeStyles = (baseStyles: any, additionalStyles: any) => {
  return { ...baseStyles, ...additionalStyles };
};

export default theme; 