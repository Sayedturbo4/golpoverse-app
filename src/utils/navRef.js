import { createNavigationContainerRef } from '@react-navigation/native';

// Navigation ref so the drawer (rendered outside the navigator) and the
// deep-link handler can navigate without a screen's navigation prop.
export const navigationRef = createNavigationContainerRef();

export function navigate(name, params) {
  if (navigationRef.isReady()) navigationRef.navigate(name, params);
}
