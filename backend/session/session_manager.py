class MedicalSession:

    MAX_FOLLOWUPS = 5

    def __init__(self, original_question):
            self.original_question = original_question

            self.followup_count = 0
            self.history = []
            self.known_information = {}
            self.candidate_diseases = []
            self.asked_questions = []

            self.pending_followup_question = None

            # NEW
            self.completed = False

    def reset(self, new_question):
            self.original_question = new_question

            self.followup_count = 0

            self.history = []

            self.known_information = {}

            self.candidate_diseases = []

            self.asked_questions = []

            self.pending_followup_question = None

            self.completed = False


    def add_followup(
            self,
            question,
            answer
    ):

        self.history.append({

            "question": question,

            "answer": answer

        })

        self.followup_count += 1


    def update_information(
            self,
            key,
            value
    ):

        self.known_information[key] = value


    def update_candidates(
            self,
            candidates
    ):

        self.candidate_diseases = candidates


    def can_continue(self):

        return (
            self.followup_count
            < self.MAX_FOLLOWUPS
        )


    def build_search_query(self):

        query_parts = [

            self.original_question.strip()

        ]

        for item in self.history:

            question = item.get(

                "question",

                ""

            )

            answer = item.get(

                "answer",

                ""

            )

            query_parts.append(

                f"Follow-up question: {question}\n"
                f"User answer: {answer}"

            )

        return "\n\n".join(

            query_parts

        )


    def get_history(self):

        return self.history