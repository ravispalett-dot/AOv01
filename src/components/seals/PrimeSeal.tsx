import React from 'react';
import { MembershipSeal, MembershipSealProps } from './MembershipSeal';

export const PrimeSeal: React.FC<Omit<MembershipSealProps, 'tier'>> = (props) => {
  return <MembershipSeal {...props} tier="prime" />;
};

export default PrimeSeal;
