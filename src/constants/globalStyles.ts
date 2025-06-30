import { ViewStyle } from "react-native";

export const globalStyles: { [key: string]: ViewStyle } = {
  container: {
    flex: 1,
    backgroundColor: 'white',
  },

  section: {
    paddingHorizontal: 16,
    paddingVertical: 9,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
}