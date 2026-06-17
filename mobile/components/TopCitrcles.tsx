import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

const TopCircles = () => {
  return (
    <View style={{ width: '100%', alignItems: 'center' }}>
      <Svg width={428} height={337} viewBox="0 0 428 337" fill="none">
        {}
        <Circle opacity={0.2} cx={199.5} cy={65.5} r={271.5} fill="url(#paint0)" />

        {}
        <Circle opacity={0.2} cx={418} cy={66} r={196} fill="url(#paint1)" />

        <Defs>
          <LinearGradient
            id="paint0"
            x1="199.5"
            y1="-206"
            x2="199.5"
            y2="337"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0" stopColor="#0095CF" />
            <Stop offset="1" stopColor="#04CF9E" />
          </LinearGradient>

          <LinearGradient
            id="paint1"
            x1="418"
            y1="-130"
            x2="418"
            y2="262"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0" stopColor="#0095CF" />
            <Stop offset="1" stopColor="#04CF9E" />
          </LinearGradient>
        </Defs>
      </Svg>
    </View>
  );
};

export default TopCircles;
