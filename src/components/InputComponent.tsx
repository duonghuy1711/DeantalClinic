import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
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
  } = prop;

  return (
    <View style={styles.container}>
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
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 10,
    minHeight: 50,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  leftIcon: {
    marginRight: 8,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    paddingRight: 40, // Chừa chỗ cho rightIcon
  },
  rightIcon: {
    position: 'absolute',
    right: 0,
    padding: 10,
  },
});
