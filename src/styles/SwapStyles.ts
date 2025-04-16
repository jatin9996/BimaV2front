import styled from 'styled-components';

export const SwapContainer = styled.div`
  @apply max-w-[480px] w-full p-4 bg-[rgb(13,17,28)] rounded-3xl border border-opacity-10 border-white shadow-lg;
`;

export const SwapHeader = styled.div`
  @apply flex justify-between items-center mb-4 p-2;
`;

export const SwapTitle = styled.h2`
  @apply text-white text-base font-medium;
`;

export const TokenInput = styled.div`
  @apply bg-opacity-70 bg-[rgb(13,17,28)] rounded-2xl p-4 mb-1 border border-opacity-10 border-white;
`;

export const InputRow = styled.div`
  @apply flex justify-between items-center;
`;

export const Input = styled.input`
  @apply bg-transparent border-none text-white text-2xl outline-none w-full;
  
  &::placeholder {
    @apply text-[#5D6785];
  }
`;

export const TokenSelect = styled.button`
  @apply bg-[#191B1F] border border-[#40444F] rounded-xl px-3 py-2 text-white flex items-center gap-2 cursor-pointer;
  
  &:hover {
    @apply bg-[#2C2F36];
  }
`;

export const TokenLogo = styled.div`
  @apply w-6 h-6 rounded-full mr-2;
  
  ${(props) => props.as === 'img' && `
    @apply object-cover;
  `}
`;

export const SwapButton = styled.button`
  @apply w-full bg-[rgb(76,130,251)] text-white border-none rounded-xl px-4 py-3 text-base font-semibold mt-2 transition-colors;
  
  &:disabled {
    @apply bg-opacity-10 cursor-not-allowed;
  }
  
  &:hover:not(:disabled) {
    @apply bg-[rgb(56,110,231)];
  }
`;

export const SwitchButton = styled.button`
  @apply bg-[#191B1F] border-4 border-[#2C2F36] rounded-lg w-8 h-8 flex items-center justify-center -my-2 relative z-10 cursor-pointer;
  
  &:hover {
    @apply bg-[#2C2F36];
  }
`;
