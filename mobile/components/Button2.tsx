import Button from '@/components/Button';
import React from 'react';
import { ViewStyle } from 'react-native';

type Button2Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
};

const Button2 = ({ title, onPress, disabled, loading, style }: Button2Props) => (
  <Button text={title} onPress={onPress} disabled={disabled} loading={loading} style={style} />
);

export default Button2;
