package in.rojgarnest.app;

import android.content.Intent;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.pdf.PdfDocument;
import android.net.Uri;
import android.os.Bundle;
import android.widget.EditText;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.appbar.MaterialToolbar;

import java.io.OutputStream;

public final class ResumeActivity extends AppCompatActivity {
    private EditText name, contact, summary, education, experience, skills;
    private final ActivityResultLauncher<Intent> savePdf = registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), result -> {
        if (result.getResultCode() != RESULT_OK || result.getData() == null || result.getData().getData() == null) return;
        createPdf(result.getData().getData());
    });

    @Override protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState); ScreenInsets.install(this, R.layout.activity_resume);
        MaterialToolbar toolbar = findViewById(R.id.resumeToolbar); toolbar.setNavigationOnClickListener(v -> finish());
        name=findViewById(R.id.resumeName); contact=findViewById(R.id.resumeContact); summary=findViewById(R.id.resumeSummary);
        education=findViewById(R.id.resumeEducation); experience=findViewById(R.id.resumeExperience); skills=findViewById(R.id.resumeSkills);
        findViewById(R.id.createResume).setOnClickListener(v -> chooseDestination());
    }

    private void chooseDestination() {
        if (text(name).isEmpty() || text(contact).isEmpty()) {
            Toast.makeText(this, R.string.resume_required, Toast.LENGTH_LONG).show(); return;
        }
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE); intent.setType("application/pdf");
        intent.putExtra(Intent.EXTRA_TITLE, text(name).replaceAll("[^A-Za-z0-9_-]", "_") + "_Resume.pdf"); savePdf.launch(intent);
    }

    private void createPdf(Uri destination) {
        PdfDocument document = new PdfDocument();
        PdfDocument.Page page = document.startPage(new PdfDocument.PageInfo.Builder(595, 842, 1).create());
        Canvas canvas = page.getCanvas(); Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG); int y = 64;
        paint.setColor(Color.rgb(20,33,61)); paint.setTextSize(28); paint.setFakeBoldText(true); canvas.drawText(text(name), 48, y, paint); y += 30;
        paint.setColor(Color.rgb(67,56,202)); paint.setTextSize(12); paint.setFakeBoldText(false); canvas.drawText(text(contact), 48, y, paint); y += 38;
        y = section(canvas, paint, "PROFESSIONAL SUMMARY", text(summary), y);
        y = section(canvas, paint, "SKILLS", text(skills), y);
        y = section(canvas, paint, "EXPERIENCE", text(experience), y);
        section(canvas, paint, "EDUCATION", text(education), y);
        document.finishPage(page);
        try (OutputStream stream = getContentResolver().openOutputStream(destination)) {
            if (stream == null) throw new IllegalStateException("No output stream"); document.writeTo(stream);
            Toast.makeText(this, R.string.resume_saved, Toast.LENGTH_LONG).show();
        } catch (Exception exception) { Toast.makeText(this, R.string.resume_save_failed, Toast.LENGTH_LONG).show(); }
        finally { document.close(); }
    }

    private int section(Canvas canvas, Paint paint, String heading, String body, int y) {
        if (body.isEmpty()) return y;
        paint.setColor(Color.rgb(20,33,61)); paint.setTextSize(13); paint.setFakeBoldText(true); canvas.drawText(heading, 48, y, paint); y += 20;
        paint.setColor(Color.rgb(70,81,105)); paint.setTextSize(11); paint.setFakeBoldText(false);
        for (String paragraph : body.split("\\n")) for (String line : wrap(paragraph, 82)) { canvas.drawText(line, 48, y, paint); y += 16; }
        return y + 18;
    }

    private String[] wrap(String value, int width) {
        if (value.length() <= width) return new String[]{value};
        java.util.List<String> lines = new java.util.ArrayList<>(); StringBuilder line = new StringBuilder();
        for (String word : value.split(" ")) { if (line.length() + word.length() + 1 > width) { lines.add(line.toString()); line.setLength(0); } if (line.length() > 0) line.append(' '); line.append(word); }
        if (line.length() > 0) lines.add(line.toString()); return lines.toArray(new String[0]);
    }

    private String text(EditText view) { return view.getText() == null ? "" : view.getText().toString().trim(); }
}
