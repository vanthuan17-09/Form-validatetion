function Validator(options) {

    function getParent(element, selector) {
        while(element.parentElement) {
            if(element.parentElement.matches(selector)) {
                return element.parentElement
            }
            element = element.parentElement;
        }
    }
    var selectorRules = {};
    //Ham thuc hien validate
    function validate(inputElement, rule){
                    var errorElement = getParent(inputElement, options.formGroupSelector).querySelector(options.errorSelector); 
                    var erorMessage;

                    //Lay ra cac rules cua selector
                    var rules = selectorRules[rule.selector];
                    
                    //Lap qua tung rules va kiem tra
                    //Neu co loi thi dung viec kiem tra
                    for(var i=0; i<rules.length;++i){
                        switch(inputElement.type) {
                            case 'radio':
                            case 'checkbox':
                                erorMessage = rules[i](
                                    formElement.querySelector(rule.selector + ':checked')
                                );
                                break;
                            default:
                                erorMessage = rules[i](inputElement.value);
                        }
                        if(erorMessage) break;
                    }
                    if (erorMessage) {
                        errorElement.innerText = erorMessage;
                        getParent(inputElement, options.formGroupSelector).classList.add('invalid');
                    }
                    else{
                        errorElement.innerText = '';
                        getParent(inputElement, options.formGroupSelector).classList.remove('invalid');
                    }
                    return !erorMessage;
    }
    //Lay element cua form can validate
    var formElement = document.querySelector(options.form);
    if (formElement) {
        //Khi submit form
        formElement.onsubmit = function(e) {
            e.preventDefault();
            var isFormValid = true;
            
                //Thuc hien lap qua tung rules va validate
            options.rules.forEach(function (rule) {
                var inputElement = formElement.querySelector(rule.selector);
                var isValid = validate(inputElement, rule);
                if(!isValid){
                    isFormValid = false;
                }
              });
           
            if(isFormValid) {
                //truong hop submit voi javascript
                if(typeof options.onSubmit === 'function'){
                    var EnableInput = formElement.querySelectorAll('[name]:not([disable])');
                    var formValue = Array.from(EnableInput).reduce(function (values, input) {
                        
                        switch(input.type) {
                            case 'radio':
                                values[input.name] = formElement.querySelector('input[name="' +input.name + '"]:checked').value;
                                break;
                            case 'checkbox':
                                if(!input.matches(':checked')){
                                    values[input.name] = '';
                                    return values;
                                }
                                if(!Array.isArray(values[input.name])) {
                                    values[input.name] = [];
                                }
                                values[input.name].push(input.value);
                                break;
                            case 'file':
                                values[input.name] = input.files;
                                break;
                            default:
                                values[input.name] = input.value;
                        }
                        return values;
              }, {});
                    options.onSubmit(formValue); 
                }
                //truong hop submit voi hanh vi mac dinh
                else{
                    formElement.submit();
                }
            }
        }

        //lap qua moi rule va xu ly(lang nghe su kien: blur, input...)
        options.rules.forEach(function (rule) {
            //Luu lai cac rule cho moi input
            if(Array.isArray(selectorRules[rule.selector])){
                selectorRules[rule.selector].push(rule.test)
            }   
            else{
                selectorRules[rule.selector] = [rule.test];
            }       
            var inputElements = formElement.querySelectorAll(rule.selector);
            Array.from(inputElements).forEach(function(inputElement) {
                //Xu ly truong hop Blur khoi input
                inputElement.onblur = function(){
                    validate(inputElement, rule);
                }

                //Xu ly moi khi nguoi dung nhap vao input
                inputElement.oninput = function() {
                    var errorElement = getParent(inputElement, options.formGroupSelector).querySelector(options.errorSelector);
                    errorElement.innerText = '';
                    getParent(inputElement, options.formGroupSelector).classList.remove('invalid');
                }
            });
        });
    }
}

//dinh nghia rules
//nguyen tac cua cac rules:
// 1.Khi co loi thi tra ra cac message loi
// 2.Khi hop le thi khong tra ra cai gi ca(undifined)
Validator.isRequied = function(selector, message) {
    return {
        selector: selector,
        test: function(value) {
            return value ? undefined : message || 'Vui long nhap truong nay'
        }
    }
}

Validator.isEmail = function(selector, message) {
    return {
        selector: selector,
        test: function(value) {
            var regex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
            return regex.test(value) ? undefined : message || 'Truong nay phai la email';
        }
    }
}

Validator.minLength = function(selector, min, message) {
    return {
        selector: selector,
        test: function(value) {
            return value.length >= min ? undefined : message || `Vui long nhap toi thieu ${min} ki tu`;
        }
    }
}

Validator.isConfirmed = function(selector, getConfirmValue, message) {
    return {
        selector: selector,
        test: function(value){
            return value ===getConfirmValue() ?undefined : message || 'Gia tri nhap vao khong chinh xac';
        }
    }
}

//END
Validator({
    form: '#form-1',
    formGroupSelector: '.form-group',
    errorSelector: '.form-message',
    rules: [    
        Validator.isRequied('#fullname'),
        Validator.isEmail('#email'),
        Validator.minLength('#password', 6),
        Validator.isRequied('#password_confirmation'),
        Validator.isRequied('input[name="gender"]'),
        Validator.isConfirmed('#password_confirmation', function(){
            return document.querySelector('#form-1 #password').value;
        }, 'Mật khẩu nhập vào không chính xác')
    ],
    onSubmit: function(data) {
        //Call API
        console.log(data)
    }

})

//17.27