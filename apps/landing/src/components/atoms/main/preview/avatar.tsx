import styled from 'styled-components';
import { GRAY } from '@mokjang/constants';
import { Svg } from '@mokjang/assets';
import { SvgIcon } from '@mokjang/components';

const Circle = styled.span<{ $size: number }>`
  display: flex;
  flex: none;
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: ${GRAY.LIGHT};
`;

/** 사진이 없는 교인 표시 */
const Avatar = ({ size }: { size: number }) => (
  <Circle $size={size}>
    <SvgIcon svg={Svg.User} color={GRAY.DARK} width={2} size={size * 0.6} />
  </Circle>
);

export default Avatar;
