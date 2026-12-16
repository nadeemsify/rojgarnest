package in.rojgarnest.app;

import android.os.Bundle;
import android.view.View;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.button.MaterialButton;
import com.google.android.material.dialog.MaterialAlertDialogBuilder;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public final class MockTestActivity extends AppCompatActivity {
    public static final String EXTRA_CATEGORY = "category";
    private final List<Question> questions = new ArrayList<>();
    private int current;
    private int score;
    private TextView questionNumber, questionText, progressText;
    private RadioGroup options;
    private RadioButton optA, optB, optC, optD;
    private MaterialButton nextButton;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        ScreenInsets.install(this, R.layout.activity_mock_test);
        MaterialToolbar toolbar = findViewById(R.id.mockToolbar);
        toolbar.setNavigationOnClickListener(v -> finish());
        String cat = getIntent().getStringExtra(EXTRA_CATEGORY);
        if (cat == null) cat = "gk";
        toolbar.setTitle(titleFor(cat));

        questionNumber = findViewById(R.id.questionNumber);
        questionText = findViewById(R.id.questionText);
        progressText = findViewById(R.id.progressText);
        options = findViewById(R.id.optionsGroup);
        optA = findViewById(R.id.optionA);
        optB = findViewById(R.id.optionB);
        optC = findViewById(R.id.optionC);
        optD = findViewById(R.id.optionD);
        nextButton = findViewById(R.id.nextButton);

        loadQuestions(cat);
        if (questions.isEmpty()) {
            Toast.makeText(this, R.string.no_questions, Toast.LENGTH_LONG).show();
            finish();
            return;
        }
        showQuestion();
        nextButton.setOnClickListener(v -> handleNext());
    }

    private String titleFor(String cat) {
        if (cat.equals("math")) return getString(R.string.mock_math);
        if (cat.equals("reasoning")) return getString(R.string.mock_reasoning);
        if (cat.equals("english")) return getString(R.string.mock_english);
        if (cat.equals("computer")) return getString(R.string.mock_computer);
        return getString(R.string.mock_gk);
    }

    private void loadQuestions(String cat) {
        questions.clear();
        switch (cat) {
            case "math":
                add("If a train 300m long crosses a pole in 15 seconds, what is its speed?", "20 m/s", "15 m/s", "25 m/s", "10 m/s", 0);
                add("What is 15% of 240?", "36", "24", "48", "30", 0);
                add("A shopkeeper sells an article at 20% profit. If the cost price is ₹500, the selling price is:", "₹600", "₹550", "₹650", "₹700", 0);
                add("The HCF of 12, 18 and 24 is:", "6", "3", "12", "4", 0);
                add("If x + y = 10 and x - y = 4, then x = ?", "7", "5", "6", "8", 0);
                add("A can do a work in 10 days, B in 15 days. Together they finish in:", "6 days", "5 days", "8 days", "7 days", 0);
                add("Simple interest on ₹5000 at 8% for 2 years is:", "₹800", "₹400", "₹1000", "₹600", 0);
                add("The ratio 3:5 is equivalent to:", "6:10", "5:3", "9:12", "3:10", 0);
                add("Average of 10, 20, 30, 40, 50 is:", "30", "25", "35", "40", 0);
                add("What is the square root of 144?", "12", "14", "11", "13", 0);
                break;
            case "reasoning":
                add("Find the odd one out: Apple, Mango, Potato, Banana", "Potato", "Apple", "Mango", "Banana", 0);
                add("If APPLE is coded as 50, what is MANGO coded as?", "57", "60", "45", "52", 0);
                add("Complete the series: 2, 6, 12, 20, ?", "30", "28", "32", "25", 0);
                add("A is B's sister. C is B's mother. D is C's father. How is A related to D?", "Granddaughter", "Daughter", "Niece", "Sister", 0);
                add("If South-East becomes North, then North-East becomes:", "West", "South", "East", "North-West", 0);
                add("Mirror image of AMBULANCE as seen in a rear-view mirror:", "ECNALUBMA", "AMBULANCE", "ECNALUBM", "ABULANCE", 0);
                add("Which number replaces ?: 3, 9, 27, 81, ?", "243", "162", "108", "200", 0);
                add("Arrange: (1) Key (2) Lock (3) Door (4) Room (5) Enter", "1,2,3,5,4", "2,1,3,4,5", "1,2,3,4,5", "3,2,1,5,4", 0);
                add("If 1st January 2023 is Sunday, what day is 1st February 2023?", "Wednesday", "Monday", "Tuesday", "Thursday", 0);
                add("Statement: All dogs are animals. All animals are living beings. Conclusion:", "All dogs are living beings", "All living beings are dogs", "Some animals are not dogs", "No conclusion", 0);
                break;
            case "english":
                add("Choose the correct spelling:", "Accommodation", "Accomodation", "Acomodation", "Acommodation", 0);
                add("Synonym of 'Abundant':", "Plentiful", "Scarce", "Rare", "Meagre", 0);
                add("Antonym of 'Benevolent':", "Malevolent", "Kind", "Generous", "Charitable", 0);
                add("Fill in the blank: He ___ to school every day.", "goes", "go", "going", "gone", 0);
                add("The passive voice of 'She writes a letter' is:", "A letter is written by her", "A letter was written by her", "A letter written by her", "She is written a letter", 0);
                add("Choose the correct sentence:", "He is taller than me.", "He is more taller than me.", "He is tallest than me.", "He is taller then me.", 0);
                add("One word for 'a person who loves books':", "Bibliophile", "Philanthropist", "Misanthropist", "Bibliographer", 0);
                add("Idiom 'Break the ice' means:", "To initiate a conversation", "To break something", "To freeze water", "To stop talking", 0);
                add("The plural of 'Child' is:", "Children", "Childs", "Childrens", "Childes", 0);
                add("Which is a conjunction?", "Although", "Quickly", "Beautiful", "Running", 0);
                break;
            case "computer":
                add("Full form of CPU:", "Central Processing Unit", "Central Program Unit", "Computer Processing Unit", "Central Process Utility", 0);
                add("Which is not an operating system?", "Oracle", "Windows", "Linux", "macOS", 0);
                add("1 Kilobyte equals:", "1024 Bytes", "1000 Bytes", "512 Bytes", "2048 Bytes", 0);
                add("HTML stands for:", "HyperText Markup Language", "High Text Markup Language", "Hyper Transfer Markup Language", "HyperText Making Language", 0);
                add("Which key is used to refresh a webpage?", "F5", "F1", "F3", "F12", 0);
                add("RAM stands for:", "Random Access Memory", "Read Access Memory", "Run Access Memory", "Random Automatic Memory", 0);
                add("Which is an input device?", "Keyboard", "Monitor", "Printer", "Speaker", 0);
                add("The brain of computer is:", "CPU", "Monitor", "RAM", "Hard disk", 0);
                add("Which protocol is used for sending email?", "SMTP", "HTTP", "FTP", "TCP", 0);
                add("Binary number system has base:", "2", "8", "10", "16", 0);
                break;
            default:
                add("Who is the first President of India?", "Dr. Rajendra Prasad", "Jawaharlal Nehru", "Mahatma Gandhi", "Sardar Patel", 0);
                add("Which is the largest state of India by area?", "Rajasthan", "Madhya Pradesh", "Maharashtra", "Uttar Pradesh", 0);
                add("The national river of India is:", "Ganga", "Yamuna", "Brahmaputra", "Godavari", 0);
                add("India got independence in which year?", "1947", "1950", "1942", "1945", 0);
                add("Who wrote the Indian National Anthem?", "Rabindranath Tagore", "Bankim Chandra Chatterjee", "Subhash Chandra Bose", "Sarojini Naidu", 0);
                add("Which planet is known as the Red Planet?", "Mars", "Jupiter", "Venus", "Saturn", 0);
                add("The currency of Japan is:", "Yen", "Dollar", "Euro", "Won", 0);
                add("The largest ocean in the world is:", "Pacific Ocean", "Atlantic Ocean", "Indian Ocean", "Arctic Ocean", 0);
                add("Who invented the telephone?", "Alexander Graham Bell", "Thomas Edison", "Nikola Tesla", "Guglielmo Marconi", 0);
                add("The chemical symbol for Gold is:", "Au", "Ag", "Fe", "Cu", 0);
                break;
        }
        Collections.shuffle(questions);
    }

    private void add(String q, String a, String b, String c, String d, int correct) {
        questions.add(new Question(q, new String[]{a, b, c, d}, correct));
    }

    private void showQuestion() {
        if (current >= questions.size()) {
            showResult();
            return;
        }
        Question q = questions.get(current);
        questionNumber.setText(getString(R.string.question_number, current + 1, questions.size()));
        questionText.setText(q.text);
        progressText.setText(getString(R.string.score_progress, score, current));
        optA.setText(q.options[0]);
        optB.setText(q.options[1]);
        optC.setText(q.options[2]);
        optD.setText(q.options[3]);
        options.clearCheck();
        nextButton.setText(current == questions.size() - 1 ? getString(R.string.finish_test) : getString(R.string.next_question));
    }

    private void handleNext() {
        int checked = options.getCheckedRadioButtonId();
        if (checked == -1) {
            Toast.makeText(this, R.string.select_answer, Toast.LENGTH_SHORT).show();
            return;
        }
        int selected = -1;
        if (checked == R.id.optionA) selected = 0;
        else if (checked == R.id.optionB) selected = 1;
        else if (checked == R.id.optionC) selected = 2;
        else if (checked == R.id.optionD) selected = 3;

        Question q = questions.get(current);
        if (selected == q.correct) score++;
        current++;
        showQuestion();
    }

    private void showResult() {
        int total = questions.size();
        int percent = total > 0 ? (score * 100) / total : 0;
        String grade;
        if (percent >= 80) grade = getString(R.string.grade_excellent);
        else if (percent >= 60) grade = getString(R.string.grade_good);
        else if (percent >= 40) grade = getString(R.string.grade_average);
        else grade = getString(R.string.grade_improve);

        new MaterialAlertDialogBuilder(this)
                .setTitle(R.string.test_result)
                .setMessage(getString(R.string.result_message, score, total, percent, grade))
                .setPositiveButton(R.string.retry_test, (dialog, which) -> {
                    current = 0;
                    score = 0;
                    Collections.shuffle(questions);
                    showQuestion();
                })
                .setNegativeButton(R.string.close, (dialog, which) -> finish())
                .setCancelable(false)
                .show();
    }

    private static final class Question {
        final String text;
        final String[] options;
        final int correct;

        Question(String text, String[] options, int correct) {
            this.text = text;
            this.options = options;
            this.correct = correct;
        }
    }
}
