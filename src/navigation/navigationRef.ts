export const navigationRef: any = { current: null };

export const setNavigationRef = (ref: any) => {
  navigationRef.current = ref;
};

export const navigate = (name: string, params?: any) => {
  if (navigationRef.current) {
    navigationRef.current.navigate(name as never, params as never);
  }
}; 