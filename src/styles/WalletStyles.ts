import styled from 'styled-components';

export const ConnectButton = styled.button`
  @apply bg-[rgb(76,130,251)] text-white border-none rounded-xl px-6 py-3 text-base font-semibold cursor-pointer transition-colors;
  
  &:hover {
    @apply bg-[rgb(56,110,231)];
  }
`;

export const WalletAddress = styled.div`
  @apply bg-opacity-10 bg-white px-6 py-3 rounded-xl text-white text-base cursor-pointer;
  
  &:hover {
    @apply bg-opacity-15;
  }
`; 