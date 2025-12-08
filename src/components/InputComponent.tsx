import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import React, { ReactNode } from 'react';

interface Props {
  value: string;
  placeholder: string;
  onChangeText: (text: string) => void;
  icon?: ReactNode;
  secureTextEntry: boolean;
  keyboardType?: any;
  rightIcon?: ReactNode;
  onRightIconPress?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  placeholderTextColor?: string;
}

const InputComponent = (prop: Props) => {
  const {
    value,
    placeholder,
    onChangeText,
    icon,
    secureTextEntry,
    keyboardType,
    rightIcon,
    onRightIconPress,
    containerStyle,
    inputStyle,
    placeholderTextColor,
  } = prop;

  return (
    <View style={[styles.container, containerStyle]}>
      {icon && <View style={styles.leftIcon}>{icon}</View>}

      <TextInput
        value={value}
        placeholder={placeholder}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoComplete="off"
        textContentType="none" //tắt gợi ý bàn phím
        keyboardAppearance="default"
        style={[styles.textInput, inputStyle]}
        placeholderTextColor={placeholderTextColor || '#7a7a7a'}
      />

      {rightIcon && (
        <TouchableOpacity onPress={onRightIconPress} style={styles.rightIcon}>
          {rightIcon}
        </TouchableOpacity>
      )}
    </View>
  );
};

export default InputComponent;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderColor: '#E5E5E7',
    borderWidth: 1,
    borderRadius: 8,
    minHeight: 48,
    paddingHorizontal: 12,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  leftIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#000',
  },
  rightIcon: {
    padding: 8,
  },
});
