import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleProp, Text, TextStyle } from 'react-native';

type GradientTextProps = {
  style?: StyleProp<TextStyle>;
  children: React.ReactNode;
};

export default function GradientText({ style, children }: GradientTextProps) {
  const defaultStyle: TextStyle = {
    fontSize: 14,
    fontWeight: '600',
  };

  return (
    <MaskedView
      maskElement={
        <Text style={[defaultStyle, style, { backgroundColor: 'transparent' }]}>{children}</Text>
      }
    >
      <LinearGradient colors={['#0095CF', '#04CF9E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
        <Text style={[defaultStyle, style, { opacity: 0 }]}>{children}</Text>
      </LinearGradient>
    </MaskedView>
  );
}
