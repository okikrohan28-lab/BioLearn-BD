/**
 * Abstract Creator in the Factory Method pattern for Quiz Questions (Manual vs AI-Generated).
 */
class QuestionCreator {
  buildQuestionPayload(_quizId, _data, _order) {
    throw new Error('buildQuestionPayload() must be implemented by a concrete QuestionCreator');
  }
}

class ManualQuestionCreator extends QuestionCreator {
  buildQuestionPayload(quiz_id, q, order) {
    return {
      quiz_id,
      question_text: q.question_text.trim(),
      options: (q.options || []).map((o) => ({
        option_label: o.option_label,
        option_text: o.option_text.trim(),
      })),
      correct_answer: q.correct_answer,
      positive_marks: q.positive_marks !== undefined ? Number(q.positive_marks) : 1,
      explanation: q.explanation ? q.explanation.trim() : '',
      order: q.order !== undefined ? Number(q.order) : order,
      source: 'manual',
      status: q.status || 'published',
    };
  }
}

class AiDraftQuestionCreator extends QuestionCreator {
  buildQuestionPayload(quiz_id, q, order) {
    return {
      quiz_id,
      question_text: q.question_text.trim(),
      options: (q.options || []).map((o) => ({
        option_label: o.option_label.trim().toUpperCase(),
        option_text: o.option_text.trim(),
      })),
      correct_answer: q.correct_answer.trim().toUpperCase(),
      positive_marks: Math.max(0, Number(q.positive_marks) || 1),
      explanation: q.explanation || '',
      order: q.order !== undefined ? Number(q.order) : order,
      source: 'ai_generated',
      status: 'draft', // Human-in-the-loop review required!
      ai_metadata: {
        difficulty: q.ai_metadata?.difficulty || 'Standard',
        topic_name: q.ai_metadata?.topic_name || '',
        generated_at: new Date(),
      },
    };
  }
}

class QuestionCreatorFactory {
  static getCreator(source = 'manual') {
    if (source === 'ai_generated') {
      return new AiDraftQuestionCreator();
    }
    return new ManualQuestionCreator();
  }
}

module.exports = {
  QuestionCreator,
  ManualQuestionCreator,
  AiDraftQuestionCreator,
  QuestionCreatorFactory,
};
