function requiresReview({ answer, answerSet }) {
    if (!answer) return false;
  
    if (answerSet?.key === 'FREE_TEXT') {
      return String(answer).trim().length > 0;
    }
  
    return false;
  }
  
  module.exports = {
    requiresReview
  };