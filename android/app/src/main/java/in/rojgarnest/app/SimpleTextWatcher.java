package in.rojgarnest.app;

import android.text.Editable;
import android.text.TextWatcher;

final class SimpleTextWatcher implements TextWatcher {
    private final Runnable callback;
    SimpleTextWatcher(Runnable callback) { this.callback = callback; }
    @Override public void beforeTextChanged(CharSequence value, int start, int count, int after) { }
    @Override public void onTextChanged(CharSequence value, int start, int before, int count) { callback.run(); }
    @Override public void afterTextChanged(Editable value) { }
}
