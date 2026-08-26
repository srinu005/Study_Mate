def generate_questions(topic_name,count):
    bank=[
      {"question":f"What is a key idea when studying {topic_name}?","options":["Understanding the concept","Ignoring examples","Skipping practice","Avoiding review"],"answer":0,"explanation":"Concept understanding is the foundation for effective practice."},
      {"question":f"Which approach best improves recall of {topic_name}?","options":["Active practice","Only rereading","Never testing yourself","Skipping feedback"],"answer":0,"explanation":"Active practice and feedback improve retrieval and understanding."},
      {"question":f"What should a learner do after an incorrect answer on {topic_name}?","options":["Review the explanation","Delete the result","Skip the topic forever","Guess again without review"],"answer":0,"explanation":"Reviewing the explanation turns an error into a learning opportunity."}
    ]
    return [bank[i%len(bank)] for i in range(count)]

def answer_doubt(question,topic_name="the selected course"):
    return f"Here is a course-grounded starting point for {topic_name}: break the question into the core concept, connect it to an example, and verify the result against your study material. Your question was: {question}"
