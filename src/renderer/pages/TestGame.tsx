import { GameInstance } from '../components';
import { DEFAULT_QUESTIONS } from '../utils/defaultQuestions';

export const TestGame = () => {
  return <GameInstance questions={DEFAULT_QUESTIONS} backTo="/" />;
};
