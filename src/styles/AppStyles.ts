import styled from 'styled-components';

export const AppContainer = styled.div`
  @apply min-h-screen bg-gradient-to-b from-[rgb(99, 127, 205)] to-[rgb(23,21,34)] flex flex-col items-center p-5;
`;

export const Header = styled.div`
  @apply w-full max-w-[1200px] flex justify-end mb-8;
`;

export const MainContent = styled.main`
  @apply w-full max-w-[480px] my-16 mx-auto;
`;