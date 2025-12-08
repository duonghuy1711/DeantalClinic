import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { ms, scale, verticalScale } from '../utils/scale';

interface ProfileInputFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  editable?: boolean;
  icon?: string;
  placeholder?: string;
}

const ProfileInputField: React.FC<ProfileInputFieldProps> = ({
  label,
  value,
  onChangeText,
  editable = true,
  icon,
  placeholder = '',
}) => {
  return (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={[styles.inputWrapper, !editable && styles.disabledWrapper]}>
        {icon && (
          <Ionicons 
            name={icon} 
            size={20} 
            color={editable ? "#666" : "#999"} 
            style={styles.inputIcon} 
          />
        )}
        <TextInput
          style={[styles.textInput, !editable && styles.disabledInput]}
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          placeholder={placeholder}
          placeholderTextColor="#999"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    marginBottom: Platform.OS === 'ios' ? 20 : verticalScale(24),
  },
  inputLabel: {
    fontSize: Platform.OS === 'ios' ? 14 : ms(14),
    fontWeight: '500',
    color: '#000',
    marginBottom: Platform.OS === 'ios' ? 8 : scale(8),
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: Platform.OS === 'ios' ? 8 : scale(8),
    borderWidth: 1,
    borderColor: '#E5E5E7',
    paddingHorizontal: Platform.OS === 'ios' ? 12 : scale(12),
    minHeight: Platform.OS === 'ios' ? 48 : verticalScale(48),
  },
  disabledWrapper: {
    backgroundColor: '#F5F5F5',
    borderColor: '#E0E0E0',
  },
  inputIcon: {
    marginRight: Platform.OS === 'ios' ? 12 : scale(12),
  },
  textInput: {
    flex: 1,
    fontSize: Platform.OS === 'ios' ? 16 : ms(16),
    color: '#000',
    paddingVertical: Platform.OS === 'ios' ? 12 : verticalScale(14),
  },
  disabledInput: {
    color: '#999',
  },
});

export default ProfileInputField; 