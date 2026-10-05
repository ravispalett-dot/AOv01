import React from 'react';
import { MembershipSeal, MembershipSealProps } from './MembershipSeal';

export const BasicSeal: React.FC<Omit<MembershipSealProps, 'tier'>> = (props) => {
  return <MembershipSeal {...props} tier="basic" />;
};

export default BasicSeal;
